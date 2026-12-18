// 个人空间端到端加密：AES-256-GCM，密钥仅保存在本机浏览器（localStorage），永不上传服务端。
// YPC2（当前格式）：'YPC2'（4 字节魔数）+ 包裹 IV（12）+ 用主密钥加密的文件密钥（32+16）+ 数据 IV（12）+ 密文（含 16 字节认证标签）
//   —— 每个文件使用独立的随机文件密钥，分享链接只携带该文件专属密钥，不暴露主密钥；
//      主密钥可解开包裹得到该文件密钥，因此本机始终能校验“密钥是否与文件匹配”。
// YPC1（历史格式）：'YPC1'（4）+ IV（12）+ 密文，直接使用主密钥加密，仍保持可解密。
// 服务端只存密文，没有密钥，无法解密；更换设备或清除浏览器数据后需导入密钥备份。

const MAGIC_V1 = new TextEncoder().encode('YPC1');
const MAGIC_V2 = new TextEncoder().encode('YPC2');
const IV_LEN = 12;
const TAG_LEN = 16;
const KEY_LEN = 32;
// YPC1：魔数(4) + IV(12)
const HEADER_V1_LEN = 4 + IV_LEN;
// YPC2 偏移：魔数(4) → 包裹 IV(12) → 包裹后的文件密钥(48) → 数据 IV(12)
const WRAP_IV_OFFSET = 4;
const WRAPPED_KEY_OFFSET = WRAP_IV_OFFSET + IV_LEN;
const WRAPPED_KEY_LEN = KEY_LEN + TAG_LEN;
const DATA_IV_OFFSET = WRAPPED_KEY_OFFSET + WRAPPED_KEY_LEN;
const HEADER_V2_LEN = DATA_IV_OFFSET + IV_LEN;

function storageKey(userId: number) {
  return `yunpan_personal_key_${userId}`;
}

function hasMagic(bytes: Uint8Array, magic: Uint8Array) {
  return bytes.length >= magic.length && magic.every((v, i) => bytes[i] === v);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  let binary: string;
  try {
    binary = atob(b64);
  } catch {
    throw new Error('密钥格式不正确，请输入分享者提供的解密密钥或完整分享链接');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function importKey(raw: string): Promise<CryptoKey> {
  const bytes = base64ToBytes(raw);
  if (bytes.length !== 32) throw new Error('密钥格式不正确，应为 256 位（32 字节）密钥');
  return crypto.subtle.importKey('raw', bytes as unknown as BufferSource, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

/** 读取本机保存的个人空间密钥（base64）；不存在时返回 null */
export function getPersonalKeyRaw(userId: number): string | null {
  return localStorage.getItem(storageKey(userId));
}

/** 生成新的 256 位密钥并保存到本机（覆盖旧密钥前需确认，旧密文将无法解密） */
export async function createPersonalKey(userId: number): Promise<string> {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const raw = await crypto.subtle.exportKey('raw', key);
  const b64 = bytesToBase64(new Uint8Array(raw));
  localStorage.setItem(storageKey(userId), b64);
  return b64;
}

/** 确保本机已有密钥：首次进入个人空间上传时自动生成 */
export async function ensurePersonalKey(userId: number): Promise<{ raw: string; created: boolean }> {
  const existing = getPersonalKeyRaw(userId);
  if (existing) return { raw: existing, created: false };
  return { raw: await createPersonalKey(userId), created: true };
}

/** 导入密钥：支持直接粘贴 base64 密钥，或粘贴/上传导出的 .json 密钥备份 */
export async function importPersonalKey(userId: number, text: string): Promise<string> {
  const trimmed = text.trim();
  let raw = trimmed;
  if (trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    raw = String(parsed.key || '');
  }
  const bytes = base64ToBytes(raw);
  if (bytes.length !== 32) throw new Error('密钥格式不正确，应为 256 位（32 字节）密钥');
  await importKey(raw);
  localStorage.setItem(storageKey(userId), raw);
  return raw;
}

/**
 * 客户端加密（YPC2）：为每个文件生成独立的随机文件密钥，用主密钥包裹后写入密文头。
 * 这样不同文件、不同时间分享的密钥互不相同，分享链接也不暴露主密钥。
 */
export async function encryptFile(file: File, rawKey: string): Promise<File> {
  const master = await importKey(rawKey);
  const plain = await file.arrayBuffer();
  const fileKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);
  const rawFileKey = await crypto.subtle.exportKey('raw', fileKey);
  // 用主密钥包裹文件密钥，所有者凭主密钥即可随时解出该文件专属密钥
  const wrapIv = crypto.getRandomValues(new Uint8Array(IV_LEN));
  const wrapped = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: wrapIv as unknown as BufferSource }, master, rawFileKey)
  );
  const dataIv = crypto.getRandomValues(new Uint8Array(IV_LEN));
  const cipher = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: dataIv as unknown as BufferSource }, fileKey, plain)
  );
  const out = new Uint8Array(HEADER_V2_LEN + cipher.length);
  out.set(MAGIC_V2, 0);
  out.set(wrapIv, WRAP_IV_OFFSET);
  out.set(wrapped, WRAPPED_KEY_OFFSET);
  out.set(dataIv, DATA_IV_OFFSET);
  out.set(cipher, HEADER_V2_LEN);
  return new File([out as unknown as BlobPart], file.name, {
    type: file.type || 'application/octet-stream',
    lastModified: file.lastModified,
  });
}

/**
 * 解密服务端返回的密文，得到原始明文内容。
 * - YPC2：给定密钥若是主密钥则先解包出文件密钥（所有者场景）；解包失败说明给的是文件专属密钥，直接用它解密（接收人场景）。
 * - YPC1：历史格式，直接用给定密钥解密。
 */
export async function decryptBuffer(buf: ArrayBuffer, rawKey: string): Promise<ArrayBuffer> {
  const bytes = new Uint8Array(buf);
  if (hasMagic(bytes, MAGIC_V2)) {
    if (bytes.length < HEADER_V2_LEN + TAG_LEN) throw new Error('不是有效的加密文件');
    const key = await importKey(rawKey);
    const wrapIv = bytes.subarray(WRAP_IV_OFFSET, WRAP_IV_OFFSET + IV_LEN);
    const wrapped = bytes.subarray(WRAPPED_KEY_OFFSET, WRAPPED_KEY_OFFSET + WRAPPED_KEY_LEN);
    const dataIv = bytes.subarray(DATA_IV_OFFSET, HEADER_V2_LEN);
    const body = bytes.subarray(HEADER_V2_LEN);
    let fileKey: CryptoKey | null = null;
    try {
      const rawFileKey = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: wrapIv as unknown as BufferSource },
        key,
        wrapped as unknown as BufferSource
      );
      fileKey = await crypto.subtle.importKey('raw', rawFileKey, { name: 'AES-GCM' }, false, ['decrypt']);
    } catch {
      // 解包失败：传入的是文件专属密钥，直接尝试解密
      fileKey = key;
    }
    try {
      return await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: dataIv as unknown as BufferSource },
        fileKey,
        body as unknown as BufferSource
      );
    } catch {
      throw new Error('解密失败：密钥不正确或文件已损坏');
    }
  }
  if (hasMagic(bytes, MAGIC_V1)) {
    if (bytes.length < HEADER_V1_LEN + TAG_LEN) throw new Error('不是有效的加密文件');
    const key = await importKey(rawKey);
    const iv = bytes.subarray(4, HEADER_V1_LEN);
    try {
      return await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: iv as unknown as BufferSource },
        key,
        bytes.subarray(HEADER_V1_LEN) as unknown as BufferSource
      );
    } catch {
      throw new Error('解密失败：密钥不正确或文件已损坏');
    }
  }
  throw new Error('不是有效的加密文件');
}

/** 判断服务端返回的字节是否为密文（YPC1/YPC2 魔数）；历史明文文件不带魔数 */
export function isEncryptedPayload(buf: ArrayBuffer): boolean {
  const bytes = new Uint8Array(buf);
  if (hasMagic(bytes, MAGIC_V2)) return bytes.length >= HEADER_V2_LEN + TAG_LEN;
  if (hasMagic(bytes, MAGIC_V1)) return bytes.length >= HEADER_V1_LEN + TAG_LEN;
  return false;
}

/** 判断密文头是否为旧版 YPC1：直接用主密钥加密，所有文件共用同一把密钥 */
export function isLegacyCipherHeader(head: ArrayBuffer): boolean {
  return hasMagic(new Uint8Array(head), MAGIC_V1);
}

/**
 * 从密文头解出该文件专属密钥（base64），用于生成分享链接。
 * - YPC2：用主密钥解包；解包失败说明本机密钥与该文件不匹配（文件在别的浏览器加密过）。
 * - YPC1：历史格式直接用主密钥加密，只能返回主密钥本身。
 * 非密文（历史明文）返回 null。
 */
export async function extractFileKeyFromHeader(head: ArrayBuffer, masterRaw: string): Promise<string | null> {
  const bytes = new Uint8Array(head);
  if (hasMagic(bytes, MAGIC_V2)) {
    if (bytes.length < HEADER_V2_LEN) throw new Error('密文头不完整，请稍后重试');
    const master = await importKey(masterRaw);
    const wrapIv = bytes.subarray(WRAP_IV_OFFSET, WRAP_IV_OFFSET + IV_LEN);
    const wrapped = bytes.subarray(WRAPPED_KEY_OFFSET, WRAPPED_KEY_OFFSET + WRAPPED_KEY_LEN);
    try {
      const rawFileKey = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: wrapIv as unknown as BufferSource },
        master,
        wrapped as unknown as BufferSource
      );
      return bytesToBase64(new Uint8Array(rawFileKey));
    } catch {
      throw new Error('本机密钥与该文件不匹配（文件可能在其他浏览器加密），无法生成可用的分享链接');
    }
  }
  if (hasMagic(bytes, MAGIC_V1)) return masterRaw;
  return null;
}

export async function decryptBlob(blob: Blob, rawKey: string, mime?: string): Promise<Blob> {
  const plain = await decryptBuffer(await blob.arrayBuffer(), rawKey);
  return new Blob([plain], { type: mime || blob.type || 'application/octet-stream' });
}

/** 密钥 → 分享链接 # 片段（base64url）。# 之后的内容不会随 HTTP 请求发送到服务器 */
export function keyToFragment(raw: string): string {
  return raw.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** 分享链接 # 片段 → 密钥；非法片段（如复制时丢掉了 #key）直接抛错，避免误报“密钥已应用” */
export function fragmentToKey(fragment: string): string {
  const b64 = fragment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const bytes = base64ToBytes(padded);
  if (bytes.length !== 32) {
    throw new Error('密钥长度不正确，请粘贴分享者提供的完整分享链接（含 #key 部分）或 256 位密钥');
  }
  return padded;
}

/** 导出密钥备份文件到本地（仅下载，不上传） */
export function downloadKeyBackup(userId: number, userName: string) {
  const raw = getPersonalKeyRaw(userId);
  if (!raw) throw new Error('尚未生成个人空间密钥');
  const blob = new Blob(
    [JSON.stringify({ type: 'yunpan-personal-key', version: 1, user: userName, key: raw }, null, 2)],
    { type: 'application/json' }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `yunpan-personal-key-${userName}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
