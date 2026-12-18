import { useEffect, useRef, useState } from 'react';
import '@flyfish-dev/cad-viewer/style.css';

type Height = number | string;

// Universal Office 的 Web Component 运行时放在 public/vendor 下，按需从同源路径加载，
// 避免 wasm 与字体打进主包；字体目录需显式指定（默认相对 index.js 解析）。
const UO_FONTS = '/vendor/uo/font-files';
const DOC_ENTRY = '/vendor/uo/document-viewer/index.js';
const SLIDES_ENTRY = '/vendor/uo/slides-viewer/index.js';
const CAD_WASM = '/vendor/cad/wasm/';

let docModule: Promise<unknown> | null = null;
function loadDocModule() {
  if (!docModule) docModule = import(/* @vite-ignore */ DOC_ENTRY);
  return docModule;
}

let slidesModule: Promise<unknown> | null = null;
function loadSlidesModule() {
  if (!slidesModule) slidesModule = import(/* @vite-ignore */ SLIDES_ENTRY);
  return slidesModule;
}

const frameStyle = (height: Height) => ({
  position: 'relative' as const,
  height,
  background: '#eef2f7',
  borderRadius: 10,
  overflow: 'hidden' as const,
});

const errorStyle = {
  position: 'absolute' as const,
  inset: 0,
  display: 'grid' as const,
  placeItems: 'center' as const,
  color: '#64748b',
  fontSize: 13,
  background: '#f8fafc',
};

/** 把引擎抛出的原始错误翻译成用户可理解的提示，避免所有失败都显示同一句话 */
function docErrorMessage(err: unknown) {
  const msg = String((err as Error)?.message || err || '');
  if (/not a readable Word 97-2003|corrupt \.doc|invalid compound file/i.test(msg)) {
    return '该文件不是可解析的 Word 97-2003 文档（可能已加密或损坏），请下载后查看';
  }
  return '文档渲染失败，请下载后查看';
}

/** .doc / .docx：使用 Universal Office 文档引擎按 Word 版式分页渲染 */
export function OfficeDocViewer({
  data,
  height,
  fallbackText,
}: {
  data: ArrayBuffer;
  height: Height;
  /** 原版式渲染失败时的兜底：从服务端抽取正文文本，保证内容仍可阅读 */
  fallbackText?: () => Promise<string | null>;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    setError(null);
    setText(null);
    host.innerHTML = '';
    (async () => {
      try {
        await loadDocModule();
      } catch (err) {
        // 运行时资源（index.js / wasm / chunks）加载失败，通常是部署或网络问题，与文件本身无关
        console.error('[doc-preview] 预览组件加载失败', err);
        if (!cancelled) setError('预览组件加载失败，请刷新页面后重试');
        return;
      }
      if (cancelled) return;
      try {
        const el = document.createElement('universal-document-viewer') as HTMLElement & {
          loadDocx(bytes: Uint8Array): Promise<void>;
        };
        el.setAttribute('fonts', UO_FONTS);
        el.setAttribute('lang', 'en');
        // 内置下载/打印会绕过用户组下载权限，这里统一交给弹窗底部按钮
        el.setAttribute('nodownload', '');
        el.setAttribute('nodownloadpdf', '');
        el.setAttribute('noprint', '');
        el.setAttribute('nofullscreen', '');
        el.style.cssText = 'display:block;width:100%;height:100%;';
        host.appendChild(el);
        await el.loadDocx(new Uint8Array(data));
      } catch (err) {
        // 保留原始错误，便于定位是文件损坏、格式不受支持还是体积过大
        console.error('[doc-preview] 原版式渲染失败', err);
        if (cancelled) return;
        host.innerHTML = '';
        let fallback: string | null = null;
        if (fallbackText) {
          try {
            fallback = await fallbackText();
          } catch (fbErr) {
            console.error('[doc-preview] 文本降级失败', fbErr);
          }
        }
        if (cancelled) return;
        if (fallback && fallback.trim()) setText(fallback);
        else setError(docErrorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
      host.innerHTML = '';
    };
  }, [data]);

  return (
    <div style={frameStyle(height)}>
      {text !== null ? (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              flex: 'none',
              padding: '8px 12px',
              background: '#fff7e6',
              borderBottom: '1px solid #ffe7ba',
              color: '#ad6800',
              fontSize: 12,
            }}
          >
            该文件原版式渲染失败，已切换为文本预览，版式可能与原文件不同，可下载后查看原文件
          </div>
          <pre
            style={{
              flex: 1,
              minHeight: 0,
              margin: 0,
              overflow: 'auto',
              background: '#f8fafc',
              padding: 18,
              fontSize: 13,
              lineHeight: 1.8,
              whiteSpace: 'pre-wrap',
            }}
          >
            {text}
          </pre>
        </div>
      ) : (
        <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      )}
      {error && <div style={errorStyle}>{error}</div>}
    </div>
  );
}

/** .ppt / .pptx：使用 Universal Office 幻灯片引擎按原版式播放 */
export function OfficeSlidesViewer({ data, height }: { data: ArrayBuffer; height: Height }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    setFailed(false);
    host.innerHTML = '';
    (async () => {
      try {
        await loadSlidesModule();
        if (cancelled) return;
        const el = document.createElement('universal-slides-viewer') as HTMLElement & {
          loadPptx(bytes: Uint8Array): Promise<void>;
        };
        el.setAttribute('fonts', UO_FONTS);
        el.setAttribute('lang', 'en');
        el.setAttribute('nodownload', '');
        el.setAttribute('nopresent', '');
        el.setAttribute('nofullscreen', '');
        el.style.cssText = 'display:block;width:100%;height:100%;';
        host.appendChild(el);
        await el.loadPptx(new Uint8Array(data));
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      host.innerHTML = '';
    };
  }, [data]);

  return (
    <div style={frameStyle(height)}>
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      {failed && <div style={errorStyle}>演示文稿渲染失败，请下载后查看</div>}
    </div>
  );
}

/** .vsdx：浏览器本地解析 Visio 绘图并只读展示 */
export function VisioViewer({ data, height }: { data: ArrayBuffer; height: Height }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let viewer: { load(s: ArrayBuffer): Promise<unknown> } | null = null;
    setFailed(false);
    host.innerHTML = '';
    (async () => {
      try {
        const { mountViewer } = await import('visio-vanilla-viewer');
        if (cancelled) return;
        // 上游包的 d.ts 未暴露 readOnly/showToolbar（运行时 propertyKeys 里有），这里放宽类型
        viewer = mountViewer(host, { showToolbar: false, readOnly: true, locale: 'zh-CN' } as any);
        await viewer.load(data);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      // 组件卸载即移除 <visio-viewer> 元素，元素自身的 disconnectedCallback 会释放渲染资源
      host.innerHTML = '';
    };
  }, [data]);

  return (
    <div style={frameStyle(height)}>
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      {failed && <div style={errorStyle}>Visio 图纸渲染失败，请下载后查看</div>}
    </div>
  );
}

/** .dwg：LibreDWG WASM 在浏览器本地解析，WebGL 渲染 */
export function CadViewer({ data, name, height }: { data: ArrayBuffer; name: string; height: Height }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let viewer: { loadBuffer(b: ArrayBuffer, n: string): Promise<unknown>; destroy(): void } | null = null;
    setFailed(false);
    host.innerHTML = '';
    (async () => {
      try {
        const { CadViewer: Viewer } = await import('@flyfish-dev/cad-viewer');
        if (cancelled) return;
        // worker 与 wasm 必须以绝对地址传入，否则会相对 worker 自身解析而 404
        const origin = window.location.origin;
        viewer = new Viewer({
          container: host,
          renderer: 'auto',
          wasmPath: `${origin}${CAD_WASM}`,
          dwfWasmUrl: `${origin}${CAD_WASM}dwfv-render.wasm`,
          workerUrl: `${origin}${CAD_WASM}dwg-worker.js`,
          canvasOptions: { background: '#ffffff', foreground: '#1f2937', fitMode: 'auto', contrastMode: 'adaptive' },
        });
        await viewer.loadBuffer(data, name);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      viewer?.destroy();
      host.innerHTML = '';
    };
  }, [data, name]);

  return (
    <div style={frameStyle(height)}>
      <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
      {failed && <div style={errorStyle}>CAD 图纸渲染失败，请下载后查看</div>}
    </div>
  );
}
