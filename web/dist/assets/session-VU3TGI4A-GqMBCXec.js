const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index-CyMnUluz.js","assets/index-Fkk-cnYM.css"])))=>i.map(i=>d[i]);
var du=Object.defineProperty;var Lo=t=>{throw TypeError(t)};var hu=(t,e,r)=>e in t?du(t,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):t[e]=r;var g=(t,e,r)=>hu(t,typeof e!="symbol"?e+"":e,r),Dn=(t,e,r)=>e.has(t)||Lo("Cannot "+r);var l=(t,e,r)=>(Dn(t,e,"read from private field"),r?r.call(t):e.get(t)),B=(t,e,r)=>e.has(t)?Lo("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(t):e.set(t,r),k=(t,e,r,n)=>(Dn(t,e,"write to private field"),n?n.call(t,r):e.set(t,r),r),h=(t,e,r)=>(Dn(t,e,"access private method"),r);var We=(t,e,r,n)=>({set _(o){k(t,e,o,r)},get _(){return l(t,e,n)}});import{_ as os}from"./index-CyMnUluz.js";import{cs as Oo,ct as wo,cu as Ot,cv as fu,b_ as Rt,cw as pu,cx as mu,cy as is,c0 as Rr,c1 as ar,cz as hn,c2 as P,ca as et,c3 as A,cA as rr,cB as gu,cC as ss,cD as bu,cE as Q,cF as vr}from"./ribbon-tab-cue-X3TCVZSJ-BgTOfe7J.js";import{inspectVbaPackage as as,zipPackageReader as us,setVbaProjectInPackage as Cu}from"./vba-GsjppcYV.js";import{VbaHostObjects as vu,VbaRunner as Eu}from"./run-Bsg4PGYZ.js";var cs="ooxml-vba-start",xu=`(() => {
	let started = false;
	addEventListener('message', (event) => {
		const data = event.data;
		const ports = event.ports;
		if (started || event.source !== parent || !data || data.type !== '${cs}') return;
		if (typeof data.source !== 'string' || ports.length !== 2) return;
		started = true;
		const control = ports[1];
		const fail = (message) => control.postMessage({ type: 'error', message: String(message || 'The macro Worker failed.') });
		try {
			const url = URL.createObjectURL(new Blob([data.source], { type: 'text/javascript' }));
			const worker = new Worker(url, { name: 'ooxml-vba-port' });
			worker.addEventListener('error', (error) => {
				error.preventDefault();
				fail(error.message);
			});
			worker.addEventListener('messageerror', () => fail('The macro Worker received a message it could not read.'));
			worker.postMessage({ type: 'ooxml-vba-port' }, [ports[0]]);
		} catch (error) {
			fail(error && error.message);
		}
	});
})();`,Bu="'sha256-4NE2Xp5AFlVfPxutGjnGdydqXIT+cUOFIRX9hp8r0Ms='",wu=["default-src 'none'",`script-src ${Bu}`,"worker-src blob:","connect-src 'none'","img-src 'none'","style-src 'none'","font-src 'none'","media-src 'none'","object-src 'none'","frame-src 'none'","form-action 'none'","base-uri 'none'"].join("; ");function yu(){return`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${wu}"></head><body><script>${xu}<\/script></body></html>`}async function ku(t){if(typeof t=="string")return t;if(t)return t();let{VBA_WORKER_SOURCE:e}=await os(async()=>{const{VBA_WORKER_SOURCE:r}=await import("./worker-source-Cc6md1eb.js");return{VBA_WORKER_SOURCE:r}},[]);if(!e)throw new Error("The macro Worker script is only in the built ooxml-core/vba/worker-source entry; pass workerSource when running from source.");return e}function Au(t,e){return new Promise((r,n)=>{let o=setTimeout(()=>{t.removeEventListener("load",i),n(new Error("The macro sandbox did not load."))},e),i=()=>{clearTimeout(o),r()};t.addEventListener("load",i,{once:!0})})}async function Du(t={}){let e=await ku(t.workerSource),r=t.container??document.body,n=r.ownerDocument.createElement("iframe");n.setAttribute("sandbox","allow-scripts"),n.setAttribute("aria-hidden","true"),n.setAttribute("tabindex","-1"),n.setAttribute("title","Macro sandbox"),n.setAttribute("referrerpolicy","no-referrer"),n.style.cssText="position:absolute;width:0;height:0;border:0;visibility:hidden",n.srcdoc=yu();let o=Au(n,t.loadTimeoutMillis??1e4);r.append(n);try{await o}catch(c){throw n.remove(),c}let i=n.contentWindow;if(!i)throw n.remove(),new Error("The macro sandbox has no window.");let s=new MessageChannel,a=new MessageChannel;i.postMessage({type:cs,source:e},"*",[s.port2,a.port2]);let u=!1;return{postMessage(c){u||s.port1.postMessage(c)},onMessage(c){let d=p=>c(p.data),f=p=>{let m=p.data;if((m==null?void 0:m.type)!=="error")return;let b=typeof m.message=="string"?m.message.slice(0,1024):"";c({type:"fault",message:b||"The macro Worker failed."})};return s.port1.addEventListener("message",d),a.port1.addEventListener("message",f),s.port1.start(),a.port1.start(),()=>{s.port1.removeEventListener("message",d),a.port1.removeEventListener("message",f)}},terminate(){u||(u=!0,s.port1.close(),a.port1.close(),n.remove())}}}var ee=class extends Error{constructor(e,r){super(r);g(this,"code");g(this,"name","VbaModelError");this.code=e}},lr=1024*1024,Ro=Object.freeze({maxProjectBytes:64*lr,maxStreamBytes:4*lr,maxTotalBytes:32*lr,maxModules:1024,maxReferences:1024,maxRecordBytes:64*1024,maxEntries:8192,maxModuleChars:2*lr,maxTotalChars:16*lr});function yo(t={}){const e={...Ro};for(const[r,n]of Object.entries(t))if(r in Ro){if(typeof n!="number"||!Number.isSafeInteger(n)||n<0)throw new ee("invalid-argument",`The VBA limit ${r} must be a whole number.`);e[r]=n}return e}var Vo=Object.freeze({maxSourceLength:4194304,maxTokens:1e6,maxNestingDepth:256,maxLineContinuations:24,maxDiagnostics:1e3});function Fu(t){if(!t)return Vo;const e=r=>{const n=t[r];return typeof n=="number"&&Number.isInteger(n)&&n>0?n:Vo[r]};return{maxSourceLength:e("maxSourceLength"),maxTokens:e("maxTokens"),maxNestingDepth:e("maxNestingDepth"),maxLineContinuations:e("maxLineContinuations"),maxDiagnostics:e("maxDiagnostics")}}var ls=class extends Error{constructor(e,r,n){super(e==="maxSourceLength"?`VBA source is ${r} characters long, over the limit of ${n}`:`VBA source produces more than ${n} tokens`);g(this,"limit");g(this,"value");this.name="VbaLangLimitError",this.limit=e,this.value=r}},Su=Object.freeze({VBA6:-1,VBA7:-1,Win16:0,Win32:-1,Win64:-1,Mac:0});function Mu(t){const e=new Map,r=n=>{for(const[o,i]of Object.entries(n))typeof i=="boolean"?e.set(o.toLowerCase(),i?-1:0):(typeof i=="number"||typeof i=="string")&&e.set(o.toLowerCase(),i)};return r(Su),t&&r(t),e}var Tu=2049,$u=Object.freeze(["mdy","ymd","dmy"]),Iu=new Set(["mdy","ymd","dmy"]);function Pu(t={}){const e=n=>typeof n=="number"&&Number.isInteger(n)&&n>=100&&n<=9999,r=(t.dateOrder??[]).filter(n=>Iu.has(n));return{limits:Fu(t.limits),dates:{currentYear:e(t.currentYear)?t.currentYear:new Date().getFullYear(),twoDigitYearMax:e(t.twoDigitYearMax)&&t.twoDigitYearMax>=199?t.twoDigitYearMax:Tu,dateOrder:r.length>0?r:$u}}}function*Nu(t){let e=0,r=1;for(;e<t.length;){let n=e;for(;n<t.length&&t.charAt(n)!==`
`&&t.charAt(n)!=="\r";)n++;let o=n;t.charAt(o)==="\r"&&o++,t.charAt(o)===`
`&&o++,yield{text:t.slice(e,n),start:{offset:e,line:r,column:1},end:{offset:n,line:r,column:n-e+1},next:{offset:o,line:r+1,column:1}},e=o,r++}}function Lu(t){let e=!1;for(let r=0;r<t.length;r++){const n=t.charAt(r);if(n==='"')e=!e;else if(n==="'"&&!e)return t.slice(0,r).trimEnd()}return t.trimEnd()}function jo(t){const e=/^\s*([\w.$]+)\s*=\s*(.*)$/.exec(t.text);return e?{kind:"HeaderProperty",span:{start:t.start,end:t.end},name:e[1]??"",value:Lu(e[2]??"")}:null}var Ou=/^Begin(?:Property)?(?:\s+(\S+))?(?:\s+(\S+))?\s*$/i,Uo=/^End(?:Property)?$/i,Le,Ar,ut,Oe,sr,ds,hs,Ii,Ru=(Ii=class{constructor(t,e,r){B(this,sr);g(this,"source");g(this,"diagnostics");g(this,"limits");B(this,Le,[]);B(this,Ar,[]);B(this,ut,null);B(this,Oe,0);this.source=t,this.diagnostics=e,this.limits=r}read(){const t={offset:0,line:1,column:1},e=Nu(this.source);let r=e.next();for(;!r.done&&r.value.text.trim()==="";)r=e.next();if(r.done)return{header:null,end:t};const n=r.value,o=/^\s*VERSION\s+(\S+)(\s+CLASS)?\s*$/i.exec(n.text);if(!o)return{header:null,end:t};let i=n.next,s=n.end;for(r=e.next();!r.done;r=e.next()){const a=r.value;if(!h(this,sr,ds).call(this,a)||(i=a.next,s=a.end,l(this,ut)&&l(this,Le).length===0&&l(this,Oe)===0))break}return l(this,Le).length>0&&this.diagnostics.add("invalid-header","Expected: End",{start:n.start,end:s}),{header:{kind:"ModuleHeader",span:{start:n.start,end:s},version:o[1]??"",isClass:o[2]!==void 0,properties:l(this,Ar),block:l(this,ut)},end:i.offset<=this.source.length?i:s}}},Le=new WeakMap,Ar=new WeakMap,ut=new WeakMap,Oe=new WeakMap,sr=new WeakSet,ds=function(t){const e=t.text.trim(),r=Ou.exec(e),n=l(this,Le).at(-1);if(r)return h(this,sr,hs).call(this,t,r,/^BeginProperty/i.test(e));if(Uo.test(e)&&l(this,Oe)>0)return We(this,Oe)._--,!0;if(Uo.test(e)&&n)return n.span.end=t.end,l(this,Le).pop(),!0;if(l(this,Oe)>0)return!0;if(n){const i=jo(t);return i?n.properties.push(i):e!==""&&this.diagnostics.add("invalid-header","Invalid line in the module header",{start:t.start,end:t.end},"warning"),!0}if(l(this,ut)||/^Attribute\s/i.test(e))return!1;if(e==="")return!0;const o=jo(t);return o&&l(this,Ar).push(o),o!==null},hs=function(t,e,r){if(l(this,Oe)>0||l(this,Le).length>=this.limits.maxNestingDepth)return l(this,Oe)===0&&this.diagnostics.add("too-complex","Header blocks nested too deeply",{start:t.start,end:t.end}),We(this,Oe)._++,!0;const n={kind:"HeaderBlock",span:{start:t.start,end:t.end},type:r?"Property":e[1]??null,name:r?e[1]??null:e[2]??null,properties:[],children:[]},o=l(this,Le).at(-1);if(o)o.children.push(n);else if(!l(this,ut))k(this,ut,n);else return!1;return l(this,Le).push(n),!0},Ii);function fs(t,e,r){return new Ru(t,e,r).read()}var Vu=new Set(["vb_predeclaredid","vb_exposed","vb_creatable","vb_globalnamespace"]);function ps(t,e){for(const r of t){if(r.kind!=="AttributeStatement"||r.name.toLowerCase()!==e)continue;const n=r.values[0];if((n==null?void 0:n.kind)==="StringLiteral")return n.value}return null}function ju(t){var e,r,n,o;return(n=(r=(e=t.header)==null?void 0:e.block)==null?void 0:r.type)!=null&&n.startsWith("{")?"form":ps(t.members,"vb_base")!==null?"document":(o=t.header)!=null&&o.isClass||t.members.some(i=>i.kind==="AttributeStatement"&&Vu.has(i.name.toLowerCase()))?"class":"standard"}function ft(t){return{start:t,end:t}}function Uu(t,e){return e>=t.start.offset&&e<t.end.offset}var wn=class extends Error{constructor(){super("Nesting limit"),this.name="NestingLimit"}},kt,Te,Ge,At,Dr,Pi,_u=(Pi=class{constructor(t,e,r){g(this,"tokens");g(this,"diagnostics");g(this,"limits");B(this,kt,0);B(this,Te,null);B(this,Ge,null);B(this,At,0);B(this,Dr,0);g(this,"depth",0);g(this,"singleLineIf",0);g(this,"blocks",[]);this.tokens=t,this.diagnostics=e,this.limits=r}get token(){return this.peek(0)}peek(t){let e=t;if(l(this,Te)){if(e===0)return l(this,Te);e--}return this.tokens[Math.min(l(this,kt)+e,this.tokens.length-1)]}get consumed(){return l(this,At)}get stalls(){return l(this,Dr)}advance(){const t=this.token;if(l(this,Te))k(this,Te,null);else{if(t.kind==="eof")return t;We(this,kt)._++}return We(this,At)._++,k(this,Ge,t),t}readNext(t){k(this,Te,t)}mark(){return{index:l(this,kt),pending:l(this,Te),last:l(this,Ge),consumed:l(this,At),diagnostics:this.diagnostics.items.length}}reset(t){k(this,kt,t.index),k(this,Te,t.pending),k(this,Ge,t.last),k(this,At,t.consumed),this.diagnostics.items.length=t.diagnostics}get previousEnd(){return l(this,Ge)?l(this,Ge).span.end:this.token.span.start}spanFrom(t){const e="span"in t?t.span:t,r=this.previousEnd;return{start:e.start,end:r.offset>=e.start.offset?r:e.start}}isWord(t,e=0){const r=this.peek(e);return r.kind==="word"&&!r.bracketed&&r.suffix===null&&r.lower===t}isPunct(t,e=0){const r=this.peek(e);return r.kind==="punct"&&r.value===t}eatWord(t){return this.isWord(t)?this.advance():null}eatPunct(t){return this.isPunct(t)?(this.advance(),!0):!1}expectWord(t,e){return this.eatWord(t)?!0:(this.expected(e),!1)}expectPunct(t){return this.eatPunct(t)?!0:(this.expected(t),!1)}expected(t){const e=this.token,r=e.kind==="newline"||e.kind==="eof"?ft(e.span.start):e.span;this.error("expected",`Expected: ${t}`,r)}error(t,e,r){this.diagnostics.add(t,e,r)}atLineEnd(){const{kind:t}=this.token;return t==="newline"||t==="eof"}atStatementEnd(){const t=this.token;return this.atLineEnd()||t===l(this,Te)||t.kind==="punct"&&t.value===":"?!0:this.singleLineIf>0&&this.isWord("else")}afterSeparator(){const t=l(this,Ge);return t!==null&&(t.kind==="newline"||t.kind==="punct"&&t.value===":")}skipToStatementEnd(){for(;!this.atStatementEnd();)this.advance()}skipStatement(){this.atLineEnd()||this.advance(),this.skipToStatementEnd()}skipSeparators(){for(;this.token.kind==="newline"||this.isPunct(":");)this.advance()}enter(){if(++this.depth>this.limits.maxNestingDepth)throw this.depth--,new wn}leave(){this.depth--}nested(t){this.enter();try{return t()}finally{this.leave()}}loop(){return new Wu(this)}recoverStall(){return We(this,Dr)._++,this.token.kind==="eof"?!1:(this.error("unexpected","Syntax error",this.token.span),this.advance(),!0)}},kt=new WeakMap,Te=new WeakMap,Ge=new WeakMap,At=new WeakMap,Dr=new WeakMap,Pi),Fr,Ni,Wu=(Ni=class{constructor(t){g(this,"cursor");B(this,Fr,-1);this.cursor=t}continues(){return this.cursor.consumed===l(this,Fr)&&!this.cursor.recoverStall()?!1:(k(this,Fr,this.cursor.consumed),!0)}},Fr=new WeakMap,Ni);function Er(t){return{kind:"NameRef",span:t.span,name:t.name,suffix:t.suffix,bracketed:t.bracketed}}var Se=class{constructor(t){g(this,"parser");this.parser=t}get p(){return this.parser.cursor}},vn,ms,Li,zu=(Li=class extends Se{constructor(){super(...arguments);B(this,vn)}list(e,r=!1){const n=this.p,o=[];if(e&&n.eatPunct(")"))return o;const i=()=>e?n.isPunct(")")||n.atLineEnd():n.atStatementEnd();do{const s=n.token;if(n.isPunct(",")||i()){o.length>0&&i()&&n.error("unexpected","Syntax error",ft(s.span.start));const d=ft(s.span.start);o.push({kind:"Argument",span:d,value:null,name:null,byVal:!1});continue}let a=null;s.kind==="word"&&n.isPunct(":=",1)&&(a=Er(s),n.advance(),n.advance());const u=n.eatWord("byval")!==null,c=r&&n.isPunct("#")?h(this,vn,ms).call(this):this.parser.expressions.parse();o.push({kind:"Argument",span:n.spanFrom(s),value:c,name:a,byVal:u})}while(n.eatPunct(","));return e&&n.expectPunct(")"),o}},vn=new WeakSet,ms=function(){const e=this.p,r=e.advance(),n=e.nested(()=>this.parser.expressions.postfix());return{kind:"FileNumber",span:e.spanFrom(r),expression:n}},Li),Hu={if:"endif",select:"endselect",with:"endwith",sub:"endsub",function:"endfunction",property:"endproperty",type:"endtype",enum:"endenum"},qu=new Set(["public","private","friend","static","global"]),Ku={if:new Set(["elseif","else","endif"]),select:new Set(["case","endselect"]),for:new Set(["next"]),do:new Set(["loop"]),while:new Set(["wend"]),with:new Set(["endwith"]),procedure:new Set(["endsub","endfunction","endproperty","procedure"])},Gu={elseif:"Else without If",else:"Else without If",endif:"End If without block If",case:"Case without Select Case",endselect:"End Select without Select Case",next:"Next without For",loop:"Loop without Do",wend:"Wend without While",endwith:"End With without With",endsub:"End Sub without Sub",endfunction:"End Function without Function",endproperty:"End Property without Property",procedure:"Expected: End Sub",endtype:"End Type without Type",endenum:"End Enum without Enum"};function Yu(t,e){return t.isWord("sub",e)||t.isWord("function",e)?!0:t.isWord("property",e)&&(t.isWord("get",e+1)||t.isWord("let",e+1)||t.isWord("set",e+1))}function Un(t){let e=0;for(;e<2;){const r=t.peek(e);if(r.kind!=="word"||!qu.has(r.lower)||r.bracketed)break;e++}return Yu(t,e)}function Fe(t){const e=t.token;if(e.kind!=="word"||e.bracketed||e.suffix!==null)return null;switch(e.lower){case"elseif":case"else":case"endif":case"case":case"next":case"loop":case"wend":return e.lower;case"end":{const r=t.peek(1);return r.kind==="word"&&!r.bracketed?Hu[r.lower]??null:null}}return Un(t)?"procedure":null}function ko(t){return Gu[t]}function gs(t,e){return t.blocks.some(r=>Ku[r].has(e))}var Ju=class extends Se{parse(t){const e=this.p;e.enter(),e.blocks.push(t);const r=[];try{for(const n=e.loop();n.continues()&&(e.skipSeparators(),e.token.kind!=="eof");){if(this.labelStartsHere()){r.push(this.label());continue}const o=Fe(e);if(o&&gs(e,o))break;if(o)r.push(this.skipInvalid(ko(o),"block-mismatch"));else{const i=this.parser.statements.parse();i&&r.push(i)}}}finally{e.blocks.pop(),e.leave()}return r}skipInvalid(t,e,r=this.p.token){const n=this.p;return n.skipStatement(),n.error(e,t,n.spanFrom(r)),{kind:"InvalidStatement",span:n.spanFrom(r)}}eatEnd(t){const e=this.p;if(Fe(e)!==t)return!1;const r=e.advance();return r.kind==="word"&&r.lower==="end"&&e.advance(),!0}labelStartsHere(){const t=this.p,e=t.token;return e.lineStart?e.kind==="number"?e.radix===10&&e.integral&&e.suffix===null:e.kind==="word"&&e.suffix===null&&(e.keyword===null||e.bracketed)&&t.isPunct(":",1):!1}label(){const t=this.p,e=t.advance(),r=e.kind==="number",n=r?e.text:e.kind==="word"?e.name:e.text,o={kind:"LabelRef",span:e.span,name:n,isLineNumber:r};return t.eatPunct(":"),{kind:"Label",span:t.spanFrom(e),label:o}}labelRef(){const t=this.p,e=t.token;return e.kind==="number"&&e.integral&&e.radix===10?(t.advance(),{kind:"LabelRef",span:e.span,name:e.text,isLineNumber:!0}):e.kind==="word"?(t.advance(),{kind:"LabelRef",span:e.span,name:e.name,isLineNumber:!1}):(t.expected("label"),{kind:"LabelRef",span:ft(e.span.start),name:"",isLineNumber:!1})}},Xu=new Set(["=","<>","<",">","<=",">="]),Ee,bs,Cs,_n,Wn,vs,Oi,Zu=(Oi=class extends Se{constructor(){super(...arguments);B(this,Ee)}parseIf(){return this.p.nested(()=>h(this,Ee,bs).call(this))}parseSelect(){const e=this.p,r=this.parser.blocks,n=e.advance();e.expectWord("case","Case");const o=this.parser.expressions.parse(),i=[];let s=null;return h(this,Ee,Wn).call(this,()=>{e.atStatementEnd()||(e.expected("end of statement"),e.skipToStatementEnd());for(const a=e.loop();a.continues();){e.skipSeparators();const u=Fe(e);if(u==="case"){const c=e.advance();if(e.eatWord("else")){s!==null&&e.error("block-mismatch","Case Else already given",c.span),s=r.parse("select");continue}const d=h(this,Ee,vs).call(this);s!==null&&e.error("block-mismatch","Case after Case Else",c.span);const f=r.parse("select");i.push({kind:"CaseClause",span:e.spanFrom(c),tests:d,body:f})}else{if(r.eatEnd("endselect"))break;if(e.token.kind==="eof"||u&&gs(e,u)){e.error("block-mismatch","Select Case without End Select",n.span);break}else r.skipInvalid("Expected: Case","expected")}}return{kind:"SelectCase",span:e.spanFrom(n),subject:o,cases:i,elseBody:s}})}},Ee=new WeakSet,bs=function(){const e=this.p,r=e.advance(),n=this.parser.expressions.parse();return e.expectWord("then","Then"),e.atLineEnd()?h(this,Ee,Wn).call(this,()=>{const o=this.parser.blocks,i=o.parse("if"),s=[{kind:"IfBranch",span:e.spanFrom(r),condition:n,body:i}];let a=null;for(const u=e.loop();u.continues();){const c=Fe(e);if(c==="elseif"&&a===null){const d=e.advance(),f=this.parser.expressions.parse();e.expectWord("then","Then");const p=o.parse("if"),m=e.spanFrom(d);s.push({kind:"IfBranch",span:m,condition:f,body:p})}else if(c==="else"&&a===null)e.advance(),a=o.parse("if");else{if(o.eatEnd("endif"))break;if(c==="elseif"||c==="else")o.skipInvalid("Else without If","block-mismatch");else{e.error("block-mismatch","Block If without End If",r.span);break}}}return{kind:"If",span:e.spanFrom(r),form:"block",branches:s,elseBody:a}}):h(this,Ee,Cs).call(this,r,n)},Cs=function(e,r){const n=this.p;n.singleLineIf++;try{const o=h(this,Ee,_n).call(this),i={kind:"IfBranch",span:n.spanFrom(e),condition:r,body:o},s=n.eatWord("else")?h(this,Ee,_n).call(this):null;return{kind:"If",span:n.spanFrom(e),form:"singleLine",branches:[i],elseBody:s}}finally{n.singleLineIf--}},_n=function(){const e=this.p,r=[],n=e.token;if(n.kind==="number"&&n.integral){const o=this.parser.blocks.labelRef();r.push({kind:"GoTo",span:o.span,label:o})}for(const o=e.loop();o.continues();){for(;e.eatPunct(":"););if(e.atLineEnd()||e.isWord("else"))break;const i=Fe(e);if(i){r.push(this.parser.blocks.skipInvalid(ko(i),"block-mismatch"));continue}const s=this.parser.statements.parse();s&&r.push(s)}return r},Wn=function(e){const r=this.p,n=r.singleLineIf;r.singleLineIf=0;try{return e()}finally{r.singleLineIf=n}},vs=function(){const e=this.p,r=this.parser.expressions,n=[];do{const o=e.token,i=e.eatWord("is")!==null,s=e.token;if(s.kind==="punct"&&Xu.has(s.value)){e.advance();const u=r.parse(),c=s.value;n.push({kind:"CaseIs",span:e.spanFrom(o),operator:c,value:u});continue}i&&e.expected("comparison operator");const a=r.parse();if(e.eatWord("to")){const u=r.parse();n.push({kind:"CaseRange",span:e.spanFrom(o),from:a,to:u})}else n.push({kind:"CaseValue",span:e.spanFrom(o),value:a})}while(e.eatPunct(","));return n},Oi),En,Es,Ri,Qu=(Ri=class extends Se{constructor(){super(...arguments);B(this,En)}nameRef(e="identifier"){const r=this.p,n=r.token;return n.kind==="word"?(n.keyword!==null&&r.error("expected",`Expected: ${e}`,n.span),r.advance(),Er(n)):(r.expected(e),{kind:"NameRef",span:ft(n.span.start),name:"",suffix:null,bracketed:!1})}asClause(){const e=this.p,r=e.token;if(!e.eatWord("as"))return null;const n=e.eatWord("new")!==null,o=this.parser.expressions.typeRef(),i=e.eatPunct("*")?this.parser.expressions.parse():null;let s=!1;return e.isPunct("(")&&e.isPunct(")",1)&&(e.advance(),e.advance(),s=!0),{kind:"AsClause",span:e.spanFrom(r),type:o,isNew:n,fixedLength:i,isArray:s}}bounds(){const e=this.p,r=[];if(e.eatPunct(")"))return r;do{const n=e.token,o=this.parser.expressions.parse();let i=null,s=o;e.eatWord("to")&&(i=o,s=this.parser.expressions.parse()),r.push({kind:"ArrayBound",span:e.spanFrom(n),lower:i,upper:s})}while(e.eatPunct(","));return e.expectPunct(")"),r}variables(e,r){const n=this.p,o=[];do{const i=n.token,s=n.eatWord("withevents")!==null,a=this.nameRef(),u=h(this,En,Es).call(this),c=this.asClause();o.push({kind:"VariableDeclarator",span:n.spanFrom(i),name:a,withEvents:s,dimensions:u,asClause:c})}while(n.eatPunct(","));return{kind:"VariableDeclaration",span:n.spanFrom(e.span),keyword:r,declarators:o}}constants(e,r){const n=this.p;n.advance();const o=[];do{const i=n.token,s=this.nameRef(),a=this.asClause();n.expectPunct("=");const u=this.parser.expressions.parse();o.push({kind:"ConstantDeclarator",span:n.spanFrom(i),name:s,asClause:a,value:u})}while(n.eatPunct(","));return{kind:"ConstDeclaration",span:n.spanFrom(e.span),scope:r,declarators:o}}parameters(){const e=this.p,r=[];if(!e.eatPunct("(")||e.eatPunct(")"))return r;do{const n=e.token,o=e.eatWord("optional")!==null,i=e.eatWord("byval")?"ByVal":e.eatWord("byref")?"ByRef":null,s=e.eatWord("paramarray")!==null,a=this.nameRef();let u=!1;e.isPunct("(")&&(e.advance(),e.expectPunct(")"),u=!0);const c=this.asClause(),d=e.eatPunct("=")?this.parser.expressions.parse():null;d&&!o&&e.error("unexpected","Only Optional parameters can have a default value",e.spanFrom(n)),r.push({kind:"Parameter",span:e.spanFrom(n),name:a,optional:o,passing:i,paramArray:s,isArray:u,asClause:c,defaultValue:d})}while(e.eatPunct(","));return e.expectPunct(")"),r}attribute(){const e=this.p,r=e.advance(),n=[];do{const i=e.token;if(i.kind!=="word"){e.expected("identifier");break}e.advance(),n.push(i.name)}while(e.eatPunct("."));e.expectPunct("=");const o=[];do o.push(this.parser.expressions.parse());while(e.eatPunct(","));return{kind:"AttributeStatement",span:e.spanFrom(r),name:n.join("."),values:o}}},En=new WeakSet,Es=function(){const e=this.p,r=e.token;if(!e.eatPunct("("))return null;const n=this.bounds();return{kind:"ArrayDimensions",span:e.spanFrom(r),bounds:n}},Ri),mt=t=>new Set(t.toLowerCase().split(/\s+/)),ec=mt(`Call Case Close Const Declare DefBool DefByte DefCur DefDate
	DefDbl DefInt DefLng DefLngLng DefLngPtr DefObj DefSng DefStr DefVar Dim Do Else ElseIf End EndIf
	Enum Erase Event Exit For Friend Function Get Global GoSub GoTo If Implements Input Let Lock Loop
	LSet Next On Open Option Print Private Public Put RaiseEvent ReDim Resume Return RSet Seek Select
	Set Static Stop Sub Type Unlock Wend While With Write`),tc=mt(`Any As ByRef ByVal Case Each Else In New Shared Until WithEvents
	Write Optional ParamArray Preserve Spc Tab Then To`),rc=mt("AddressOf And Eqv Imp Is Like New Mod Not Or TypeOf Xor"),xs=mt("Array Circle Input InputB LBound Scale UBound"),Bs=mt(`Boolean Byte Currency Date Double Integer Long LongLong LongPtr
	Single String Variant`),nc=mt("True False Nothing Empty Null"),ws=mt(`Abs CBool CByte CCur CDate CDbl CDec CInt CLng CLngLng CLngPtr
	CSng CStr CVar CVErr Date Debug DoEvents Fix Int Len LenB Me PSet Sgn String`);mt(`Attribute LINEINPUT VB_Base VB_Control VB_Creatable
	VB_Customizable VB_Description VB_Exposed VB_Ext_KEY VB_GlobalNameSpace VB_HelpID VB_Invoke_Func
	VB_Invoke_Property VB_Invoke_PropertyPut VB_Invoke_PropertyPutRef VB_MemberFlags VB_Name
	VB_PredeclaredId VB_ProcData VB_TemplateDerived VB_UserMemId VB_VarDescription VB_VarHelpID
	VB_VarMemberFlags VB_VarProcData VB_VarUserMemId CDecl Decimal DefDec Rem`);var oc=new Set([...ec,...tc,...rc,...xs,...Bs,...nc,...ws,"attribute","cdecl","decimal","defdec","rem"]);function ic(t){return oc.has(t)?t:void 0}var ys=new Set([...xs,...ws,"string","date","seek","decimal"]),sc=new Map(["Boolean","Byte","Currency","Date","Decimal","Double","Integer","Long","LongLong","LongPtr","Object","Single","String","Variant","Any"].map(t=>[t.toLowerCase(),t])),ks={Imp:1,Eqv:2,Xor:3,Or:4,And:5,"=":7,"<>":7,"<":7,">":7,"<=":7,">=":7,Like:7,Is:7,"&":8,"+":9,"-":9,Mod:10,"\\":11,"*":12,"/":12,"^":14},ac={mod:"Mod",like:"Like",is:"Is",and:"And",or:"Or",xor:"Xor",eqv:"Eqv",imp:"Imp"};function uc(t){return t.kind==="punct"?t.value in ks?t.value:null:t.kind==="word"&&!t.bracketed&&t.suffix===null?ac[t.lower]??null:null}var cc=new Set(["input","inputb"]),se,Gr,As,Ds,Fs,zn,Ss,Vi,lc=(Vi=class extends Se{constructor(){super(...arguments);B(this,se)}parse(){return this.p.nested(()=>h(this,se,Gr).call(this,0))}memberName(){const e=this.p,r=e.token;return r.kind==="word"?(e.advance(),Er(r)):(e.expected("identifier"),{kind:"NameRef",span:ft(r.span.start),name:"",suffix:null,bracketed:!1})}postfix(e={}){return this.continuePostfix(h(this,se,Ds).call(this),e)}continuePostfix(e,r={}){const n=this.p;let o=e,i=0;try{for(;;){const s=n.token;if(s.kind!=="punct")return o;const a=s.spaceBefore&&!s.afterContinuation,u=(s.value==="."||s.value==="!")&&!a,c=s.value==="("&&!(r.stopAtSpacedParen&&s.spaceBefore);if(!u&&!c)return o;n.enter(),i++,o=h(this,se,Ss).call(this,o,s.value==="("?"(":s.value==="."?".":"!")}}finally{n.depth-=i}}typeRef(){const e=this.p,r=e.token,n=[];for(;;){const s=e.token;if(s.kind!=="word"){e.expected("identifier");break}if(e.advance(),n.push(Er(s)),!e.isPunct(".")||e.peek(1).kind!=="word")break;e.advance()}const o=n[0],i=n.length===1&&o&&!o.bracketed?sc.get(o.name.toLowerCase())??null:null;return{kind:"TypeRef",span:n.length?e.spanFrom(r):ft(r.span.start),name:n.map(s=>s.name).join("."),parts:n,builtin:i}}},se=new WeakSet,Gr=function(e){const r=this.p;let n=h(this,se,As).call(this),o=0;try{for(;;){const i=uc(r.token);if(!i)return n;const s=ks[i];if(s<e)return n;r.enter(),o++,r.advance();const a=h(this,se,Gr).call(this,s+1);n={kind:"Binary",span:{start:n.span.start,end:a.span.end},operator:i,left:n,right:a}}}finally{r.depth-=o}},As=function(){const e=this.p,r=e.token,n=e.isPunct("-")||e.isPunct("+");if(n||e.isWord("not")){const o=n?r.text==="+"?"+":"-":"Not";return e.nested(()=>{e.advance();const i=h(this,se,Gr).call(this,n?13:7);return{kind:"Unary",span:e.spanFrom(r),operator:o,operand:i}})}if(e.eatWord("typeof")){const o=this.postfix();e.expectWord("is","Is");const i=this.typeRef();return{kind:"TypeOf",span:e.spanFrom(r),expression:o,type:i}}if(e.eatWord("new")){const o=this.typeRef();return{kind:"New",span:e.spanFrom(r),type:o}}if(e.eatWord("addressof")){const o=this.postfix();return{kind:"AddressOf",span:e.spanFrom(r),procedure:o}}return this.postfix()},Ds=function(){const e=this.p,r=e.token;switch(r.kind){case"number":{e.advance();const{value:n,bigValue:o,exact:i,literalType:s,radix:a,suffix:u,text:c}=r;return{kind:"NumberLiteral",span:r.span,value:n,bigValue:o,exact:i,literalType:s,radix:a,suffix:u,text:c}}case"string":return e.advance(),{kind:"StringLiteral",span:r.span,value:r.value};case"date":return e.advance(),{kind:"DateLiteral",span:r.span,value:r.value,parts:r.parts};case"invalid":return e.advance(),{kind:"InvalidExpression",span:r.span};case"word":return h(this,se,Fs).call(this)??h(this,se,zn).call(this);case"punct":if(r.value==="("){e.advance();const n=this.parse();return e.expectPunct(")"),{kind:"Paren",span:e.spanFrom(r),expression:n}}if(r.value==="."||r.value==="!"){e.advance();const n=this.memberName();return r.value==="."?{kind:"MemberAccess",span:e.spanFrom(r),object:null,member:n}:{kind:"DictionaryAccess",span:e.spanFrom(r),object:null,key:n}}}return h(this,se,zn).call(this)},Fs=function(){const e=this.p,r=e.token;if(r.kind!=="word")return null;const{keyword:n,span:o}=r;return n==="true"||n==="false"?(e.advance(),{kind:"BooleanLiteral",span:o,value:n==="true"}):n==="nothing"||n==="empty"||n==="null"?(e.advance(),{kind:n==="nothing"?"NothingLiteral":n==="empty"?"EmptyLiteral":"NullLiteral",span:o}):n==="me"?(e.advance(),{kind:"Me",span:o}):n!==null&&!ys.has(n)?null:(e.advance(),{kind:"Name",span:o,name:Er(r)})},zn=function(){return this.p.expected("expression"),{kind:"InvalidExpression",span:ft(this.p.token.span.start)}},Ss=function(e,r){const n=this.p;if(n.advance(),r==="("){const s=e.kind==="Name"&&cc.has(e.name.name.toLowerCase()),a=this.parser.arguments.list(!0,s);return{kind:"CallOrIndex",span:{start:e.span.start,end:n.previousEnd},target:e,args:a}}const o=this.memberName(),i={start:e.span.start,end:n.previousEnd};return r==="."?{kind:"MemberAccess",span:i,object:e,member:o}:{kind:"DictionaryAccess",span:i,object:e,key:o}},Vi),dc={append:"Append",binary:"Binary",input:"Input",output:"Output",random:"Random"},L,Me,xe,Yr,Ms,ji,hc=(ji=class extends Se{constructor(){super(...arguments);B(this,L)}parse(e){const r=this.p,n=r.token;switch(e){case"open":return h(this,L,Ms).call(this);case"close":{r.advance();const o=[];if(!r.atStatementEnd())do o.push(h(this,L,Me).call(this));while(r.eatPunct(","));return{kind:"Close",span:r.spanFrom(n),fileNumbers:o}}case"print":{r.advance(),r.isPunct("#")||r.expected("#");const o=h(this,L,Me).call(this),i=r.eatPunct(",")?h(this,L,Yr).call(this):[];return{kind:"Print",span:r.spanFrom(n),channel:"file",fileNumber:o,items:i}}case"write":{r.advance();const o=h(this,L,Me).call(this),i=r.eatPunct(",")?h(this,L,Yr).call(this):[];return{kind:"Write",span:r.spanFrom(n),fileNumber:o,items:i}}case"input":{r.advance();const o=h(this,L,Me).call(this);r.expectPunct(",");const i=[];do i.push(this.parser.expressions.postfix());while(r.eatPunct(","));return{kind:"Input",span:r.spanFrom(n),fileNumber:o,targets:i}}case"line":{r.advance(),r.expectWord("input","Input");const o=h(this,L,Me).call(this);r.expectPunct(",");const i=this.parser.expressions.postfix();return{kind:"LineInput",span:r.spanFrom(n),fileNumber:o,target:i}}case"get":case"put":{r.advance();const o=h(this,L,Me).call(this);r.expectPunct(",");const i=r.isPunct(",")?null:h(this,L,xe).call(this);r.expectPunct(",");const s=h(this,L,xe).call(this);return{kind:e==="get"?"Get":"Put",span:r.spanFrom(n),fileNumber:o,recordNumber:i,target:s}}case"seek":{r.advance();const o=h(this,L,Me).call(this);r.expectPunct(",");const i=h(this,L,xe).call(this);return{kind:"Seek",span:r.spanFrom(n),fileNumber:o,position:i}}case"lock":case"unlock":{r.advance();const o=h(this,L,Me).call(this);let i=null,s=null;return r.eatPunct(",")&&(r.isWord("to")||(i=h(this,L,xe).call(this)),r.eatWord("to")&&(s=h(this,L,xe).call(this))),{kind:e==="lock"?"Lock":"Unlock",span:r.spanFrom(n),fileNumber:o,from:i,to:s}}case"width":{r.advance();const o=h(this,L,Me).call(this);r.expectPunct(",");const i=h(this,L,xe).call(this);return{kind:"Width",span:r.spanFrom(n),fileNumber:o,width:i}}}return this.parser.blocks.skipInvalid("Syntax error","unexpected")}debugPrint(){const e=this.p,r=e.advance();e.advance(),e.advance();const n=h(this,L,Yr).call(this);return{kind:"Print",span:e.spanFrom(r),channel:"debug",fileNumber:null,items:n}}},L=new WeakSet,Me=function(){return this.p.eatPunct("#"),h(this,L,xe).call(this)},xe=function(){return this.parser.expressions.parse()},Yr=function(){const e=this.p,r=[];for(const n=e.loop();!e.atStatementEnd()&&n.continues();){const o=e.token,i=e.consumed;let s="value",a=null;e.isWord("spc")&&e.isPunct("(",1)?(e.advance(),e.advance(),s="spc",a=h(this,L,xe).call(this),e.expectPunct(")")):e.isWord("tab")?(e.advance(),s="tab",e.eatPunct("(")&&(a=h(this,L,xe).call(this),e.expectPunct(")"))):!e.isPunct(";")&&!e.isPunct(",")&&(a=h(this,L,xe).call(this));const u=e.eatPunct(";")?";":e.eatPunct(",")?",":null;if(r.push({kind:"OutputItem",span:e.spanFrom(o),form:s,value:a,separator:u}),e.consumed===i)break}return r},Ms=function(){const e=this.p,r=e.advance(),n=h(this,L,xe).call(this);let o=null;if(e.eatWord("for")){const c=e.token;o=c.kind==="word"?dc[c.lower]??null:null,o?e.advance():e.expected("Append or Binary or Input or Output or Random")}let i=null;e.eatWord("access")&&(e.eatWord("read")?i=e.eatWord("write")?"ReadWrite":"Read":e.eatWord("write")?i="Write":e.expected("Read or Write"));let s=null;e.eatWord("shared")?s="Shared":e.eatWord("lock")&&(e.eatWord("read")?s=e.eatWord("write")?"LockReadWrite":"LockRead":e.eatWord("write")?s="LockWrite":e.expected("Read or Write")),e.expectWord("as","As");const a=h(this,L,Me).call(this);let u=null;return e.eatWord("len")&&(e.expectPunct("="),u=h(this,L,xe).call(this)),{kind:"Open",span:e.spanFrom(r),path:n,mode:o,access:i,lock:s,fileNumber:a,recordLength:u}},ji),fc={do:"Do",for:"For",function:"Function",property:"Property",sub:"Sub"},R,bt,Jr,Hn,Ts,qn,$s,Is,Ps,Ns,Ui,pc=(Ui=class extends Se{constructor(){super(...arguments);B(this,R)}parse(e){switch(e){case"exit":return h(this,R,Ts).call(this);case"goto":return h(this,R,qn).call(this,"GoTo");case"gosub":return h(this,R,qn).call(this,"GoSub");case"on":return h(this,R,$s).call(this);case"resume":return h(this,R,Is).call(this);case"redim":return h(this,R,Ns).call(this);case"erase":return h(this,R,bt).call(this,r=>({kind:"Erase",span:r.span,targets:h(this,R,Jr).call(this,()=>this.parser.expressions.postfix())}));case"raiseevent":return h(this,R,bt).call(this,r=>{const n=this.parser.declarations.nameRef(),o=this.p.eatPunct("(")?this.parser.arguments.list(!0):[];return{kind:"RaiseEvent",span:r.span,name:n,args:o}});case"lset":case"rset":return h(this,R,bt).call(this,r=>{const{target:n,value:o}=h(this,R,Hn).call(this);return{kind:e==="lset"?"LSet":"RSet",span:r.span,target:n,value:o}});case"set":case"let":return h(this,R,bt).call(this,r=>({kind:"Assignment",span:r.span,assignment:e==="set"?"Set":"Let",explicitLet:e==="let",...h(this,R,Hn).call(this)}));case"name":return h(this,R,bt).call(this,r=>{const n=this.parser.expressions.parse();this.p.expectWord("as","As");const o=this.parser.expressions.parse();return{kind:"Name",span:r.span,oldPath:n,newPath:o}});case"error":return h(this,R,bt).call(this,r=>({kind:"Error",span:r.span,number:this.parser.expressions.parse()}))}return null}},R=new WeakSet,bt=function(e){const r=this.p,n=r.advance();return{...e(n),span:r.spanFrom(n)}},Jr=function(e){const r=[];do r.push(e());while(this.p.eatPunct(","));return r},Hn=function(){const e=this.parser.expressions.postfix();return this.p.expectPunct("="),{target:e,value:this.parser.expressions.parse()}},Ts=function(){const e=this.p,r=e.advance(),n=e.token,o=n.kind==="word"&&!n.bracketed?fc[n.lower]:void 0;return o?e.advance():e.expected("Do or For or Sub or Function or Property"),{kind:"Exit",span:e.spanFrom(r),target:o??"Sub"}},qn=function(e){const r=this.p,n=r.advance(),o=this.parser.blocks.labelRef();return{kind:e,span:r.spanFrom(n),label:o}},$s=function(){const e=this.p,r=e.advance(),n=e.eatWord("local")!==null;if(n||e.isWord("error")){e.expectWord("error","Error");const a=(c,d=null)=>({kind:"OnError",span:e.spanFrom(r),local:n,action:c,label:d});if(e.eatWord("resume"))return e.expectWord("next","Next"),a("resumeNext");e.expectWord("goto","GoTo");const u=e.token;if(u.kind==="number"&&u.value===0&&u.integral)return e.advance(),a("disable");if(e.eatPunct("-")){const c=e.token;return c.kind==="number"&&c.value===1?e.advance():e.expected("1"),a("clear")}return a("goto",this.parser.blocks.labelRef())}const o=this.parser.expressions.parse(),i=e.isWord("gosub");!e.eatWord("goto")&&!e.eatWord("gosub")&&e.expected("GoTo or GoSub");const s=h(this,R,Jr).call(this,()=>this.parser.blocks.labelRef());return{kind:"OnGoTo",span:e.spanFrom(r),selector:o,gosub:i,labels:s}},Is=function(){const e=this.p,r=e.advance(),n=(i,s=null)=>({kind:"Resume",span:e.spanFrom(r),action:i,label:s});if(e.atStatementEnd())return n("retry");if(e.eatWord("next"))return n("next");const o=e.token;return o.kind==="number"&&o.value===0&&o.integral?(e.advance(),n("retry")):n("label",this.parser.blocks.labelRef())},Ps=function(){const e=this.p,r=this.parser.expressions,n=e.token;let o;if(e.eatPunct(".")){const i=r.memberName();o={kind:"MemberAccess",span:e.spanFrom(n),object:null,member:i}}else{const i=this.parser.declarations.nameRef();o={kind:"Name",span:i.span,name:i}}for(;e.eatPunct(".");){const i=r.memberName();o={kind:"MemberAccess",span:e.spanFrom(n),object:o,member:i}}return o},Ns=function(){const e=this.p,r=this.parser.declarations,n=e.advance(),o=e.eatWord("preserve")!==null,i=h(this,R,Jr).call(this,()=>{const s=e.token,a=h(this,R,Ps).call(this),u=e.expectPunct("(")?r.bounds():[],c=r.asClause();return{kind:"ReDimClause",span:e.spanFrom(s),target:a,bounds:u,asClause:c}});return{kind:"ReDim",span:e.spanFrom(n),preserve:o,clauses:i}},Ui);function Kn(t){switch(t.kind){case"Name":return t.name.name.toLowerCase();case"Me":return"me";case"MemberAccess":{const e=t.object?Kn(t.object):"";return e===null?null:`${e}.${t.member.name.toLowerCase()}`}default:return null}}var pt,Gn,Yn,_i,mc=(_i=class extends Se{constructor(){super(...arguments);B(this,pt)}parseFor(){const e=this.p,r=this.parser.expressions,n=e.advance();if(e.eatWord("each")){const d=r.postfix();e.expectWord("in","In");const f=r.parse(),p=this.parser.blocks.parse("for"),m=h(this,pt,Gn).call(this,n,d);return{kind:"ForEach",span:m.span,element:d,collection:f,body:p,nextCounter:m.counter,sharedNext:m.shared}}const o=r.postfix();e.expectPunct("=");const i=r.parse();e.expectWord("to","To");const s=r.parse(),a=e.eatWord("step")?r.parse():null,u=this.parser.blocks.parse("for"),c=h(this,pt,Gn).call(this,n,o);return{kind:"For",span:c.span,counter:o,start:i,end:s,step:a,body:u,nextCounter:c.counter,sharedNext:c.shared}}parseDo(){const e=this.p,r=e.advance();let n=h(this,pt,Yn).call(this,"pre");const o=this.parser.blocks.parse("do");if(Fe(e)==="loop"){const i=e.advance(),s=h(this,pt,Yn).call(this,"post");s&&n&&e.error("unexpected","Do and Loop cannot both have a condition",i.span),n??(n=s)}else e.error("block-mismatch","Do without Loop",r.span);return{kind:"DoLoop",span:e.spanFrom(r),condition:n,body:o}}parseWhile(){const e=this.p,r=e.advance(),n=this.parser.expressions.parse(),o=this.parser.blocks.parse("while");return Fe(e)==="wend"?e.advance():e.error("block-mismatch","While without Wend",r.span),{kind:"While",span:e.spanFrom(r),condition:n,body:o}}parseWith(){const e=this.p,r=e.advance(),n=this.parser.expressions.parse(),o=this.parser.blocks.parse("with");return this.parser.blocks.eatEnd("endwith")||e.error("block-mismatch","With without End With",r.span),{kind:"With",span:e.spanFrom(r),object:n,body:o}}},pt=new WeakSet,Gn=function(e,r){const n=this.p;if(Fe(n)!=="next")return n.error("block-mismatch","For without Next",e.span),{counter:null,shared:!1,span:n.spanFrom(e)};const o=n.advance().synthetic===!0;if(n.atStatementEnd())return{counter:null,shared:o,span:n.spanFrom(e)};const i=this.parser.expressions.postfix(),s=Kn(r),a=Kn(i);s!==null&&a!==null&&s!==a&&n.error("block-mismatch","Invalid Next control variable reference",i.span);const u=n.spanFrom(e),c=n.token;if(c.kind==="punct"&&c.value===","){n.advance();const{text:d,span:f,spaceBefore:p,afterContinuation:m}=c;n.readNext({kind:"word",text:d,span:f,spaceBefore:p,afterContinuation:m,lineStart:!1,name:"Next",lower:"next",suffix:null,bracketed:!1,keyword:"next",synthetic:!0})}return{counter:i,shared:o,span:u}},Yn=function(e){const r=this.p,n=r.token,o=r.isWord("while")?"While":r.isWord("until")?"Until":null;if(!o)return null;r.advance();const i=this.parser.expressions.parse();return{kind:"LoopCondition",span:r.spanFrom(n),mode:o,position:e,expression:i}},_i),Ls={defbool:"Boolean",defbyte:"Byte",defcur:"Currency",defdate:"Date",defdbl:"Double",defint:"Integer",deflng:"Long",deflnglng:"LongLong",deflngptr:"LongPtr",defobj:"Object",defsng:"Single",defstr:"String",defvar:"Variant",defdec:"Decimal"};function gc(t){return t in Ls}var fe,Jn,Xn,Xr,Zn,Wi,bc=(Wi=class extends Se{constructor(){super(...arguments);B(this,fe)}typeDeclaration(e,r){const n=this.p,o=this.parser.declarations,i=h(this,fe,Jn).call(this),s=[];for(const a=n.loop();a.continues()&&!h(this,fe,Xn).call(this,"endtype",e,"Expected: End Type");){const u=n.token,c=o.nameRef();let d=null;if(n.isPunct("(")){const m=n.advance(),b=o.bounds();d={kind:"ArrayDimensions",span:n.spanFrom(m),bounds:b}}const f=o.asClause();f||n.expected("As");const p=n.spanFrom(u);s.push({kind:"TypeMember",span:p,name:c,dimensions:d,asClause:f}),h(this,fe,Xr).call(this)}return{kind:"TypeDeclaration",span:n.spanFrom(e),scope:r,name:i,members:s}}enumDeclaration(e,r){const n=this.p,o=h(this,fe,Jn).call(this),i=[];for(const s=n.loop();s.continues()&&!h(this,fe,Xn).call(this,"endenum",e,"Expected: End Enum");){const a=n.token,u=this.parser.declarations.nameRef(),c=n.eatPunct("=")?this.parser.expressions.parse():null;i.push({kind:"EnumMember",span:n.spanFrom(a),name:u,value:c}),h(this,fe,Xr).call(this)}return{kind:"EnumDeclaration",span:n.spanFrom(e),scope:r,name:o,members:i}}declare(e,r){const n=this.p,o=this.parser.declarations;n.advance();const i=n.eatWord("ptrsafe")!==null,s=n.eatWord("sub")?"Sub":n.eatWord("function")?"Function":null;s||n.expected("Sub or Function");const a=o.nameRef(),u=n.eatWord("cdecl")!==null;n.expectWord("lib","Lib");const c=h(this,fe,Zn).call(this,"string constant"),d=n.eatWord("alias")?h(this,fe,Zn).call(this,"string constant"):null,f=o.parameters(),p=o.asClause();return{kind:"DeclareStatement",span:n.spanFrom(e),scope:r,ptrSafe:i,cdecl:u,procedureKind:s??"Sub",name:a,lib:c,alias:d,parameters:f,returnType:p}}event(e,r){const n=this.p;n.advance();const o=this.parser.declarations.nameRef(),i=this.parser.declarations.parameters();return{kind:"EventDeclaration",span:n.spanFrom(e),scope:r,name:o,parameters:i}}implementsStatement(){const e=this.p,r=e.advance(),n=this.parser.expressions.typeRef();return{kind:"ImplementsStatement",span:e.spanFrom(r),type:n}}defType(){const e=this.p,r=e.advance(),n=Ls[r.kind==="word"?r.lower:""]??"Variant",o=[],i=()=>{const s=e.token;return s.kind==="word"&&s.name.length===1&&/[A-Za-z]/.test(s.name)?(e.advance(),s.name.toUpperCase()):(e.expected("letter"),"A")};do{const s=e.token,a=i(),u=e.eatPunct("-")?i():a;o.push({kind:"LetterRange",span:e.spanFrom(s),from:a,to:u})}while(e.eatPunct(","));return{kind:"DefTypeStatement",span:e.spanFrom(r),type:n,ranges:o}}option(){const e=this.p,r=e.advance();if(e.eatWord("explicit"))return{kind:"OptionExplicit",span:e.spanFrom(r)};if(e.eatWord("base")){const n=e.token,o=n.kind==="number"&&n.integral?n.value:-1;return o===0||o===1?e.advance():e.expected("0 or 1"),{kind:"OptionBase",span:e.spanFrom(r),base:o===1?1:0}}if(e.eatWord("compare")){const n=e.eatWord("binary")?"Binary":e.eatWord("text")?"Text":e.eatWord("database")?"Database":null;return n||e.expected("Binary or Text"),{kind:"OptionCompare",span:e.spanFrom(r),mode:n??"Binary"}}return e.eatWord("private")?(e.expectWord("module","Module"),{kind:"OptionPrivateModule",span:e.spanFrom(r)}):(e.expected("Base or Compare or Explicit or Private"),{kind:"OptionExplicit",span:e.spanFrom(r)})}},fe=new WeakSet,Jn=function(){this.p.advance();const e=this.parser.declarations.nameRef();return h(this,fe,Xr).call(this),e},Xn=function(e,r,n){const o=this.p;return this.parser.blocks.eatEnd(e)?!0:o.token.kind!=="eof"&&Fe(o)!=="procedure"?!1:(o.error("block-mismatch",n,r.span),!0)},Xr=function(){const e=this.p;e.atStatementEnd()||(e.expected("end of statement"),e.skipToStatementEnd()),e.skipSeparators()},Zn=function(e){const r=this.p,n=r.token;return n.kind==="string"?(r.advance(),n.value):(r.expected(e),"")},Wi),_o={public:"Public",private:"Private",global:"Global",friend:"Friend"},Fn="Invalid outside procedure",xn,Os,zi,Cc=(zi=class extends Se{constructor(){super(...arguments);B(this,xn)}parseMembers(){const e=this.p,r=[];for(const n=e.loop();n.continues()&&(e.skipSeparators(),e.token.kind!=="eof");){const o=e.token;try{const i=h(this,xn,Os).call(this);i&&r.push(i)}catch(i){if(!(i instanceof wn))throw i;this.parser.blocks.skipInvalid("Expression too complex","too-complex",o)}!e.atStatementEnd()&&Fe(e)!=="procedure"&&(e.expected("end of statement"),e.skipStatement())}return r}},xn=new WeakSet,Os=function(){const e=this.p,{blocks:r,declarations:n,moduleDeclarations:o}=this.parser,i=e.token,s=(p,m)=>(r.skipInvalid(p,m,i),null);if(i.kind!=="word"||i.bracketed||r.labelStartsHere())return s(Fn,"invalid-outside-procedure");const a=Fe(e);if(a&&a!=="procedure")return s(ko(a),"block-mismatch");let u=null,c=!1;for(let p=0;p<2;p++){const m=e.token;if(m.kind!=="word"||m.bracketed)break;if(u===null&&m.lower in _o)u=_o[m.lower]??null,e.advance();else if(!c&&m.lower==="static"&&Un(e))c=!0,e.advance();else break}const d=e.token,f=d.kind==="word"&&!d.bracketed?d.lower:"";if(f==="sub"||f==="function"||f==="property"&&Un(e)){const p=u==="Global"?"Public":u;return this.parser.procedures.parse(i,p,c)}switch(f){case"dim":return e.advance(),n.variables(i,"Dim");case"const":return n.constants(i,u);case"type":return o.typeDeclaration(i,u);case"enum":return o.enumDeclaration(i,u);case"declare":return o.declare(i,u);case"event":return o.event(i,u);case"implements":return o.implementsStatement();case"option":return o.option();case"attribute":return n.attribute();case"static":return s(Fn,"invalid-outside-procedure")}return u!==null&&u!=="Friend"?n.variables(i,u):gc(f)?o.defType():s(Fn,"invalid-outside-procedure")},zi),vc={Sub:"endsub",Function:"endfunction",Property:"endproperty"},Ec=class extends Se{parse(t,e,r){const n=this.p,{declarations:o,blocks:i}=this.parser,s=n.advance();let a="Sub",u="Sub";if(s.kind==="word"&&s.lower==="function")a=u="Function";else if(s.kind==="word"&&s.lower==="property"){u="Property";const x=n.advance();a=x.kind==="word"&&x.lower==="let"?"PropertyLet":x.kind==="word"&&x.lower==="set"?"PropertySet":"PropertyGet"}const c=o.nameRef("identifier"),d=o.parameters(),f=o.asClause();f&&(a==="Sub"||a==="PropertyLet"||a==="PropertySet")&&n.error("unexpected","Expected: end of statement",f.span),n.atStatementEnd()||(n.expected("end of statement"),n.skipToStatementEnd());const p=i.parse("procedure");let m=null;const b=Fe(n);if(b==="endsub"||b==="endfunction"||b==="endproperty"){const x=n.token;b!==vc[u]&&n.error("block-mismatch",`Expected: End ${u}`,x.span),i.eatEnd(b),m=n.spanFrom(x)}else n.error("block-mismatch",`Expected: End ${u}`,t.span);const E=[],C=[];for(const x of p)x.kind==="AttributeStatement"?E.push(x):C.push(x);return{kind:"ProcedureDeclaration",span:n.spanFrom(t),procedureKind:a,scope:e,isStatic:r,name:c,parameters:d,returnType:f,body:C,attributes:E,endSpan:m}}};function Wo(t){return!t.value||t.name?t:{...t,value:{kind:"Paren",span:t.span,expression:t.value}}}var xc=new Set(["public","private","global","friend"]),Bc=new Set(["open","close","print","write","input","get","put","seek","lock","unlock"]),Pe,Rs,Qn,Vs,js,Hi,wc=(Hi=class extends Se{constructor(){super(...arguments);B(this,Pe)}parse(){const e=this.p,r=e.token;let n;try{n=h(this,Pe,Rs).call(this)}catch(o){if(!(o instanceof wn))throw o;return e.error("too-complex","Expression too complex",r.span),e.skipStatement(),{kind:"InvalidStatement",span:e.spanFrom(r)}}if(!e.atStatementEnd()&&!e.afterSeparator()){const o=e.token;if(e.expected("end of statement"),e.skipStatement(),o===r)return{kind:"InvalidStatement",span:e.spanFrom(r)}}return n}},Pe=new WeakSet,Rs=function(){const e=this.p,r=e.token;if(r.kind!=="word"||r.bracketed||r.suffix!==null)return h(this,Pe,Qn).call(this);const{conditionals:n,loops:o,jumps:i,files:s,declarations:a}=this.parser,u=e.peek(1),c=u.kind==="punct"&&(u.value==="="||u.value==="."||u.value==="("||u.value==="!");switch(r.lower){case"dim":case"static":return e.advance(),a.variables(r,r.lower==="dim"?"Dim":"Static");case"const":return a.constants(r,null);case"if":return n.parseIf();case"select":return n.parseSelect();case"for":return o.parseFor();case"do":return o.parseDo();case"while":return o.parseWhile();case"with":return o.parseWith();case"return":case"stop":case"end":return e.advance(),{kind:r.lower==="return"?"Return":r.lower==="stop"?"Stop":"End",span:r.span};case"call":return h(this,Pe,js).call(this);case"attribute":return a.attribute();case"debug":if(e.isPunct(".",1)&&e.isWord("print",2))return s.debugPrint();break;case"line":if(e.isWord("input",1))return s.parse("line");break;case"width":if(e.isPunct("#",1))return s.parse("width");break;case"error":case"name":if(!c)return i.parse(r.lower);break;default:{if(Bc.has(r.lower)){if(!c||r.lower==="print"||r.lower==="input")return s.parse(r.lower);break}const d=i.parse(r.lower);if(d)return d}}return xc.has(r.lower)?this.parser.blocks.skipInvalid("Invalid inside procedure","invalid-inside-procedure"):h(this,Pe,Qn).call(this)},Qn=function(){const e=this.p,r=this.parser.expressions,n=e.token;let o=r.postfix({stopAtSpacedParen:!0});if(e.isPunct("(")&&e.token.spaceBefore){const c=e.mark(),d=r.continuePostfix(o);e.isPunct("=")?o=d:e.reset(c)}if(e.eatPunct("=")){const c=r.parse(),d=o.kind==="CallOrIndex"?h(this,Pe,Vs).call(this,o,c,n):null;return d||{kind:"Assignment",span:e.spanFrom(n),assignment:"Let",explicitLet:!1,target:o,value:c}}if(o.kind==="InvalidExpression")return e.skipStatement(),{kind:"InvalidStatement",span:e.spanFrom(n)};if(e.atStatementEnd()){if(o.kind!=="CallOrIndex")return{kind:"Call",span:e.spanFrom(n),callee:o,args:[],explicitCall:!1};o.args.length>1&&e.error("expected","Expected: =",o.span);const c=o.args.length===1?o.args[0]:void 0,d=c?[Wo(c)]:o.args;return{kind:"Call",span:e.spanFrom(n),callee:o.target,args:d,explicitCall:!1}}let i=o;const s=[],a=o.kind==="CallOrIndex"&&o.args.length===1?o.args[0]:void 0;o.kind==="CallOrIndex"&&a&&e.isPunct(",")&&(i=o.target,s.push(Wo(a)),e.advance());const u=[...s,...this.parser.arguments.list(!1)];return{kind:"Call",span:e.spanFrom(n),callee:i,args:u,explicitCall:!1}},Vs=function(e,r,n){const o=e.target;if(o.kind!=="Name"||n.kind!=="word")return null;const i=o.name.name.toLowerCase(),[s,a,u]=e.args;return i!=="mid"&&i!=="midb"||o.name.suffix==="%"||e.args.length>3||!(s!=null&&s.value)||!(a!=null&&a.value)?null:{kind:"MidAssignment",span:this.p.spanFrom(n),function:i==="mid"?"Mid":"MidB",target:s.value,start:a.value,length:(u==null?void 0:u.value)??null,value:r}},js=function(){const e=this.p,r=e.advance(),n=this.parser.expressions.postfix(),o=n.kind==="CallOrIndex";return{kind:"Call",span:e.spanFrom(r),callee:o?n.target:n,args:o?n.args:[],explicitCall:!0}},Hi),Us=class{constructor(t,e,r){g(this,"cursor");g(this,"expressions",new lc(this));g(this,"arguments",new zu(this));g(this,"declarations",new Qu(this));g(this,"moduleDeclarations",new bc(this));g(this,"blocks",new Ju(this));g(this,"conditionals",new Zu(this));g(this,"loops",new mc(this));g(this,"statements",new wc(this));g(this,"jumps",new pc(this));g(this,"files",new hc(this));g(this,"procedures",new Ec(this));g(this,"module",new Cc(this));this.cursor=new _u(t,e,r)}},ur=class extends Error{constructor(t){super(t),this.name="ConditionalEvalError"}},at=t=>({value:t,variant:!1}),Ct=t=>at(t?-1:0),yc=()=>new ur("Type mismatch");function kc(t){const e=t.trim();return/^true$/i.test(e)?-1:/^false$/i.test(e)?0:/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eEdD][+-]?\d+)?$/.test(e)?Number(e.replace(/[dD]/,"e")):null}function K({value:t}){if(typeof t=="number")return t;const e=kc(t);if(e===null)throw yc();return e}function Ac(t){const e=Math.floor(t);return t-e!==.5?Math.round(t):e%2===0?e:e+1}function eo(t,e,r){const n=Ac(K(t));if(n<e||n>r)throw new ur("Overflow");return n}var ce=t=>eo(t,-2147483648,2147483647);function nr({value:t}){return typeof t=="string"?t:String(t)}function zo(t){return K(at(t))!==0}var Dc={abs:t=>Math.abs(K(t)),sgn:t=>Math.sign(K(t)),int:t=>Math.floor(K(t)),fix:t=>Math.trunc(K(t)),len:t=>nr(t).length,cbool:t=>K(t)!==0?-1:0,cint:t=>eo(t,-32768,32767),clng:ce,cbyte:t=>eo(t,0,255),cdbl:K,csng:t=>Math.fround(K(t)),cstr:nr};function Ut(t,e){const r=(u,c)=>u<c?-1:u>c?1:0,n=t.value,o=e.value;if(typeof n==typeof o)return r(n,o);const i=typeof n=="string"?t:e,s=i===t?e:t,a=i===t?1:-1;return s.variant&&i.variant?a:s.variant?r(nr(t),nr(e)):r(K(t),K(e))}var Fc={"+":(t,e)=>typeof t.value=="string"&&typeof e.value=="string"?t.value+e.value:K(t)+K(e),"-":(t,e)=>K(t)-K(e),"*":(t,e)=>K(t)*K(e),"/":(t,e)=>{const r=K(e);if(r===0)throw new ur("Division by zero");return K(t)/r},"\\":(t,e)=>Math.trunc(ce(t)/Ho(ce(e))),Mod:(t,e)=>ce(t)%Ho(ce(e)),"^":(t,e)=>K(t)**K(e),"&":(t,e)=>nr(t)+nr(e),"=":(t,e)=>Ct(Ut(t,e)===0).value,"<>":(t,e)=>Ct(Ut(t,e)!==0).value,"<":(t,e)=>Ct(Ut(t,e)<0).value,">":(t,e)=>Ct(Ut(t,e)>0).value,"<=":(t,e)=>Ct(Ut(t,e)<=0).value,">=":(t,e)=>Ct(Ut(t,e)>=0).value,And:(t,e)=>ce(t)&ce(e),Or:(t,e)=>ce(t)|ce(e),Xor:(t,e)=>ce(t)^ce(e),Eqv:(t,e)=>~(ce(t)^ce(e)),Imp:(t,e)=>~ce(t)|ce(e)};function Ho(t){if(t===0)throw new ur("Division by zero");return t}var Ye,vt,qi,Sc=(qi=class{constructor(t){B(this,Ye);g(this,"constants");this.constants=t}evaluate(t){return h(this,Ye,vt).call(this,t).value}},Ye=new WeakSet,vt=function(t){var e;switch(t.kind){case"NumberLiteral":case"DateLiteral":case"StringLiteral":return at(t.value);case"BooleanLiteral":return Ct(t.value);case"EmptyLiteral":case"NullLiteral":return at(0);case"Name":return{value:this.constants.get(t.name.name.toLowerCase())??0,variant:!0};case"Paren":return h(this,Ye,vt).call(this,t.expression);case"Unary":{const r=h(this,Ye,vt).call(this,t.operand);return t.operator==="Not"?at(~ce(r)):at(t.operator==="-"?-K(r):K(r))}case"CallOrIndex":{const r=t.target.kind==="Name"?Dc[t.target.name.name.toLowerCase()]:void 0,n=(e=t.args[0])==null?void 0:e.value;if(r&&t.args.length===1&&n)return at(r(h(this,Ye,vt).call(this,n)));break}case"Binary":{const r=Fc[t.operator];if(r)return at(r(h(this,Ye,vt).call(this,t.left),h(this,Ye,vt).call(this,t.right)));break}}throw new ur("Constant expression required")},qi),Mc={if:"If",elseif:"ElseIf",else:"Else",end:"EndIf",endif:"EndIf",const:"Const"},Sr,Mr,Tr,Je,$r,Ir,H,Zr,_s,Ws,Qr,zs,Hs,qs,Ks,Gs,Ki,Tc=(Ki=class{constructor(t,e,r){B(this,H);g(this,"constants");g(this,"diagnostics");g(this,"limits");B(this,Sr,[]);B(this,Mr,[]);B(this,Tr,[]);B(this,Je,[]);B(this,$r);B(this,Ir,-1);this.constants=t,this.diagnostics=e,this.limits=r,k(this,$r,new Sc(t))}run(t,e){var n,o;let r=e;for(let i=0;i<t.length;){let s=i;for(;s<t.length-1&&((n=t[s])==null?void 0:n.kind)!=="newline"&&((o=t[s])==null?void 0:o.kind)!=="eof";)s++;const a=t.slice(i,s+1),u=a[0],c=a.at(-1);if(u.kind==="directive")l(this,Mr).push(h(this,H,Ws).call(this,u,a.slice(1,-1),c));else if(h(this,H,Zr).call(this)||u.kind==="eof")for(const d of a)l(this,Sr).push(d);else h(this,H,_s).call(this,r,c);r=c.span.end,i=s+1}for(const i of l(this,Je))this.diagnostics.add("conditional-compilation","#If block without #End If",i.start);return{tokens:l(this,Sr),directives:l(this,Mr),inactiveRanges:l(this,Tr)}}},Sr=new WeakMap,Mr=new WeakMap,Tr=new WeakMap,Je=new WeakMap,$r=new WeakMap,Ir=new WeakMap,H=new WeakSet,Zr=function(){var t;return((t=l(this,Je).at(-1))==null?void 0:t.active)??!0},_s=function(t,e){const r=l(this,Tr),n=r.at(-1),o=e.kind==="newline"?e.span.start:e.span.end;n&&l(this,Ir)===t.offset?r[r.length-1]={start:n.start,end:o}:r.push({start:t,end:o}),k(this,Ir,e.span.end.offset)},Ws=function(t,e,r){var f;const n={...r,kind:"eof"},o=new Us([...e,n],this.diagnostics,this.limits),i={start:t.span.start,end:((f=e.at(-1))==null?void 0:f.span.end)??t.span.end},s={token:t,parser:o,hasRest:e.length>0,span:i};let a=null,u={expression:null,value:null};switch(t.directive){case"const":({name:a,evaluated:u}=h(this,H,zs).call(this,s));break;case"if":u=h(this,H,Hs).call(this,s);break;case"elseif":u=h(this,H,qs).call(this,s);break;case"else":h(this,H,Ks).call(this,s);break;case"end":case"endif":h(this,H,Gs).call(this,s)}const c=o.cursor,d=u.value!==null||t.directive==="end"||t.directive==="endif";return c.token.kind!=="eof"&&d&&c.expected("end of statement"),{kind:"ConditionalDirective",span:i,directive:Mc[t.directive],name:a,...u}},Qr=function(t){const e=t.parser.cursor;let r=null;try{return r=t.parser.expressions.parse(),t.token.directive!=="const"&&e.expectWord("then","Then"),r.kind==="InvalidExpression"?{expression:r,value:null}:{expression:r,value:l(this,$r).evaluate(r)}}catch(n){if(n instanceof ur)this.diagnostics.add("conditional-compilation",n.message,t.span);else if(n instanceof wn)this.diagnostics.add("too-complex","Expression too complex",t.span);else throw n;return{expression:r,value:null}}},zs=function(t){const e=t.parser.cursor,r=e.token;let n=null;if(r.kind==="word"?(e.advance(),n=r.name):e.expected("identifier"),e.expectPunct("="),!h(this,H,Zr).call(this))return e.skipToStatementEnd(),{name:n,evaluated:{expression:null,value:null}};const o=h(this,H,Qr).call(this,t);return n!==null&&o.value!==null&&this.constants.set(n.toLowerCase(),o.value),{name:n,evaluated:o}},Hs=function(t){const e=h(this,H,Zr).call(this),r=e?h(this,H,Qr).call(this,t):{expression:null,value:null},n=r.value!==null&&zo(r.value);return l(this,Je).push({parentActive:e,active:n,taken:n,sawElse:!1,start:t.token.span}),r},qs=function(t){const e=l(this,Je).at(-1);if(!e||e.sawElse)return this.diagnostics.add("conditional-compilation","#ElseIf without #If",t.token.span),{expression:null,value:null};const r=e.parentActive&&!e.taken?h(this,H,Qr).call(this,t):{expression:null,value:null};return e.active=r.value!==null&&zo(r.value),e.taken||(e.taken=e.active),r},Ks=function(t){const e=l(this,Je).at(-1);if(!e||e.sawElse){this.diagnostics.add("conditional-compilation","#Else without #If",t.token.span);return}if(t.parser.cursor.skipToStatementEnd(),t.hasRest){e.parentActive&&e.taken&&this.diagnostics.add("conditional-compilation","Syntax error",t.span),e.active=!1;return}e.sawElse=!0,e.active=e.parentActive&&!e.taken,e.taken=!0},Gs=function(t){t.token.directive==="end"&&t.parser.cursor.expectWord("if","If"),l(this,Je).pop()||this.diagnostics.add("conditional-compilation","#End If without #If",t.token.span)},Ki),Kt,Gt,Gi,$c=(Gi=class{constructor(t){g(this,"max");g(this,"items",[]);B(this,Kt,0);B(this,Gt);this.max=t}add(t,e,r,n="error"){this.items.length<this.max?this.items.push({code:t,message:e,severity:n,span:r}):(We(this,Kt)._++,k(this,Gt,r))}finish(){return l(this,Kt)>0&&l(this,Gt)?[...this.items,{code:"too-many-diagnostics",message:`${l(this,Kt)} more problems were not reported`,severity:"error",span:l(this,Gt)}]:this.items}},Kt=new WeakMap,Gt=new WeakMap,Gi),Ic=[31,28,31,30,31,30,31,31,30,31,30,31];function Pc(t){return t%4===0&&(t%100!==0||t%400===0)}function Nc(t,e){return e===2&&Pc(t)?29:Ic[e-1]??0}function dr(t,e,r){return Number.isInteger(t)&&t>=100&&t<=9999&&e>=1&&e<=12&&r>=1&&r<=Nc(t,e)}function Lc(t,e,r){if(e>2)return t;const n=r-99;return n+((t-n)%100+100)%100}function Ys(t,e,r){const n=e<=2?t-1:t,o=Math.floor(n/400),i=n-o*400,s=Math.floor((153*(e+(e>2?-3:9))+2)/5)+r-1,a=i*365+Math.floor(i/4)-Math.floor(i/100)+s;return o*146097+a-719468}var Oc=Ys(1899,12,30);function Rc(t){const e=Ys(t.year,t.month,t.day)-Oc,r=(t.hour*3600+t.minute*60+t.second)/86400;return e>=0?e+r:e-r}var Vc=["january","february","march","april","may","june","july","august","september","october","november","december"];function jc(t){const e=t.toLowerCase();return e.length<3?0:Vc.findIndex(r=>r===e||r.slice(0,3)===e||e==="sept"&&r==="september")+1}var Js=/^(?:am|pm|a|p)$/i;function Uc(t){const e=[],r=/\s*(?:(\d+)|([A-Za-z]+)|([/,-])|([:.]))/y;let n=0;for(;n<t.length;){r.lastIndex=n;const o=r.exec(t);if(!o){if(/^\s*$/.test(t.slice(n)))break;return null}n=r.lastIndex,o[1]!==void 0?e.push({kind:"number",text:o[1]}):o[2]!==void 0?e.push({kind:"word",text:o[2]}):o[3]!==void 0?e.push({kind:"sep",text:o[3]}):e.push({kind:"timesep",text:o[4]??":"})}return e}var X,Xs,qe,Zs,Qs,ea,ta,Yi,_c=(Yi=class{constructor(t){B(this,X);g(this,"options");this.options=t}read(t){var a;if(t.length===0||t.length>64)return null;const e=Uc(t);if(!e||e.length===0)return null;let r=e.length;for(let u=0;u<e.length;u++){const c=e[u],d=(c==null?void 0:c.kind)==="word"&&Js.test(c.text)&&u===e.length-1;if((c==null?void 0:c.kind)==="timesep"||d){r=((a=e[u-1])==null?void 0:a.kind)==="number"?u-1:-1;break}}if(r<0)return null;const n=e.slice(0,r),o=e.slice(r),i=n.length>0?h(this,X,Xs).call(this,n):{year:1899,month:12,day:30},s=o.length>0?Wc(o):{hour:0,minute:0,second:0};return!i||!s?null:{...i,...s,hasDate:n.length>0,hasTime:o.length>0}}},X=new WeakSet,Xs=function(t){const e=[];let r=!0;for(const a of t){if(a.kind==="sep"){if(r)return null;r=!0;continue}const u=a.kind==="word"?jc(a.text):0;if(a.kind==="number")e.push({kind:"number",value:Number(a.text),digits:a.text.length});else if(u)e.push({kind:"month",value:u});else return null;r=!1}if(r||e.length<2||e.length>3)return null;const n=e.filter(a=>a.kind==="month");if(n.length>1)return null;const o=e.filter(a=>a.kind==="number"),i=n[0],s=i?h(this,X,Zs).call(this,i.value,o):o.length===3?h(this,X,Qs).call(this,o):h(this,X,ta).call(this,o);return s&&dr(s.year,s.month,s.day)?s:null},qe=function(t){return Lc(t.value,t.digits,this.options.twoDigitYearMax)},Zs=function(t,e){const[r,n]=e;if(!r)return null;const{currentYear:o}=this.options;return n?r.digits>2||r.value>31?{year:h(this,X,qe).call(this,r),month:t,day:n.value}:{year:h(this,X,qe).call(this,n),month:t,day:r.value}:r.digits<=2&&r.value<=31&&dr(o,t,r.value)?{year:o,month:t,day:r.value}:{year:h(this,X,qe).call(this,r),month:t,day:1}},Qs=function(t){for(const e of this.options.dateOrder){const r=h(this,X,ea).call(this,e,t);if(r&&dr(r.year,r.month,r.day))return r}return null},ea=function(t,[e,r,n]){if(!e||!r||!n)return null;switch(t){case"mdy":return{year:h(this,X,qe).call(this,n),month:e.value,day:r.value};case"dmy":return{year:h(this,X,qe).call(this,n),month:r.value,day:e.value};case"ymd":return{year:h(this,X,qe).call(this,e),month:r.value,day:n.value}}},ta=function([t,e]){if(!t||!e)return null;const{currentYear:r}=this.options;return t.value<=12&&e.digits<=2&&dr(r,t.value,e.value)?{year:r,month:t.value,day:e.value}:t.value<=12?{year:h(this,X,qe).call(this,e),month:t.value,day:1}:t.digits<=2&&e.value<=12&&dr(r,e.value,t.value)?{year:r,month:e.value,day:t.value}:e.value<=12?{year:h(this,X,qe).call(this,t),month:e.value,day:1}:null},Yi);function Wc(t){var a,u,c;const e=[];let r=null;for(let d=0;d<t.length;d++){const f=t[d];if(!f)return null;if(f.kind==="number"){if(((a=t[d-1])==null?void 0:a.kind)==="number")return null;e.push(Number(f.text))}else if(f.kind==="timesep"){if(((u=t[d-1])==null?void 0:u.kind)!=="number"||((c=t[d+1])==null?void 0:c.kind)!=="number")return null}else if(f.kind==="word"&&d===t.length-1&&Js.test(f.text))r=f.text.charAt(0).toLowerCase()==="p"?"p":"a";else return null}const[n,o=0,i=0]=e;if(n===void 0||e.length>3||e.length===1&&r===null)return null;let s=n;return r!==null&&s<=12&&(s=r==="p"?s%12+12:s%12),s>23||o>59||i>59?null:{hour:s,minute:o,second:i}}function zc(t,e){const r=Math.min(t.length,e+64+2);for(let n=e+1;n<r;n++){const o=t.charAt(n);if(o==="#")return n;if(o===`
`||o==="\r")return-1}return-1}var Hc="Syntax error",Ao={"%":"Integer","&":"Long","^":"LongLong","!":"Single","#":"Double","@":"Currency",$:null},to={Integer:16,Long:32,LongLong:64},qc={8:22,10:20,16:16},Kc=9223372036854775807n;function Gc(t){return t.kind==="radix"?Jc(t):Xc(t)}function tt(t,e){return{value:0,bigValue:null,exact:null,literalType:(t.suffix===null?null:Ao[t.suffix])??(t.kind==="radix"?"Long":"Double"),radix:t.kind==="radix"?t.radix:10,suffix:t.suffix,integral:t.kind==="radix"||t.fraction===null&&t.exponent===null,error:e}}function ro(t,e,r,n){const o=Number(t);return{value:o,bigValue:Number.isSafeInteger(o)?null:t.toString(),exact:null,literalType:e,radix:r,suffix:n,integral:!0,error:null}}function no(t,e){const r=t.replace(/^0+/,"")||"0";return r.length>qc[e]?null:BigInt((e===16?"0x":e===8?"0o":"")+r)}function Yc(t,e){const r=1n<<BigInt(e);return t>=r>>1n?t-r:t}function Jc(t){const e=t.suffix===null?null:Ao[t.suffix],r=e?to[e]:void 0;if(t.suffix!==null&&r===void 0)return tt(t,"invalid-number");const n=no(t.digits,t.radix);if(n===null)return tt(t,"overflow");const o=e??(n<1n<<16n?"Integer":n<1n<<32n?"Long":null),i=o?to[o]:void 0;return!o||!i||n>=(i===64&&t.radix===8?1n<<63n:1n<<BigInt(i))?tt(t,"overflow"):ro(Yc(n,i),o,t.radix,t.suffix)}function Xc(t){const e=t.fraction===null&&t.exponent===null;if(t.suffix==="$")return tt(t,"invalid-number");const r=t.suffix===null?null:Ao[t.suffix],n=r?to[r]:void 0;if(r&&n){if(!e)return tt(t,"invalid-number");const a=no(t.integer,10);return a===null||a>=1n<<BigInt(n-1)?tt(t,"overflow"):ro(a,r,10,t.suffix)}if(r==="Currency")return Qc(t);if(r===null&&e){const a=no(t.integer,10);if(a!==null&&a<1n<<31n)return ro(a,a<32768n?"Integer":"Long",10,null)}const o=Number(Zc(t)),i=r??"Double",s=i==="Single"?Math.fround(o):o;return Number.isFinite(s)?{value:s,bigValue:null,exact:null,literalType:i,radix:10,suffix:t.suffix,integral:e,error:null}:tt(t,"overflow")}function Zc(t){const e=t.fraction?`.${t.fraction}`:"";return`${t.integer||"0"}${e}${t.exponent?`e${t.exponent.value}`:""}`}function Qc(t){const e=el(t);return e===null?tt(t,"overflow"):{value:Number(e)/1e4,bigValue:null,exact:{mantissa:e.toString(),scale:4},literalType:"Currency",radix:10,suffix:t.suffix,integral:t.fraction===null&&t.exponent===null,error:null}}function el(t){var i;const e=t.fraction??"",r=(t.integer+e).replace(/^0+/,"");if(r==="")return 0n;const n=Number(((i=t.exponent)==null?void 0:i.value)??"0")-e.length+4;let o;if(n>=0){if(r.length+n>19)return null;o=BigInt(r)*10n**BigInt(n)}else{const s=-n;if(s>r.length)return 0n;const a=BigInt(r.slice(0,r.length-s)||"0"),u=r.slice(r.length-s),c=u.charAt(0);o=c>"5"||c==="5"&&(/[1-9]/.test(u.slice(1))||a%2n===1n)?a+1n:a}return o>Kc?null:o}var tl=class{constructor(t,e){g(this,"source");g(this,"pos");g(this,"line");g(this,"column");this.source=t,this.pos=e.offset,this.line=e.line,this.column=e.column}position(){return{offset:this.pos,line:this.line,column:this.column}}peek(t=0){return this.source.charAt(this.pos+t)}advance(){const t=this.source.charAt(this.pos);this.pos++,t===`
`||t==="\r"&&this.source.charAt(this.pos)!==`
`?(this.line++,this.column=1):this.column++}advanceBy(t){this.pos+=t,this.column+=t}skipLineBreak(){const t=this.peek();return t==="\r"?(this.advance(),this.peek()===`
`&&this.advance(),!0):t===`
`?(this.advance(),!0):!1}lineEnd(){let t=this.pos;const{source:e}=this;for(;t<e.length;){const r=e.charCodeAt(t);if(r===10||r===13)break;t++}return t}};function en(t){return t===" "||t==="	"||t==="　"||t===" "||t===""||t>""&&new RegExp("\\p{Zs}","u").test(t)}function _t(t){return t===`
`||t==="\r"}function zt(t){return t>="0"&&t<="9"}function ra(t){return t>="a"&&t<="z"||t>="A"&&t<="Z"?!0:t>""&&new RegExp("\\p{L}","u").test(t)}function na(t){return ra(t)||zt(t)||t==="_"||t>""&&/[\p{Mn}\p{Mc}\p{Nd}]/u.test(t)}function rl(t,e){for(let r=e;r<t.length;r++){const n=t.charAt(r);if(_t(n))return!0;if(!en(n))return!1}return!0}function nl(t){return/^[\p{L}\p{N}_(.[\]"&#]$/u.test(t)}function fn(t,e){const r=t.charAt(e);return r==="%"||r==="@"||r==="$"||r==="#"?r:r==="!"?/^[\p{L}_[]$/u.test(t.charAt(e+1))?null:"!":r==="&"||r==="^"?nl(t.charAt(e+1))?null:r:null}var ol=/[0-9a-fA-F]/,qo=/[0-7]/;function il(t,e){const r=t.charAt(e+1).toUpperCase(),n=r==="H"||r==="O";if(!n&&!qo.test(r))return null;const o=r==="H"?16:8,i=o===16?ol:qo,s=n?e+2:e+1;let a=s;for(;a<t.length&&i.test(t.charAt(a));)a++;if(a===s)return null;const u=fn(t,a);return{kind:"radix",radix:o,digits:t.slice(s,a),suffix:u,end:u?a+1:a}}function sl(t,e){let r=e;const n=()=>{const c=r;for(;r<t.length&&zt(t.charAt(r));)r++;return t.slice(c,r)},o=c=>{if(!/[eEdD]/.test(t.charAt(c)))return!1;const d=t.charAt(c+1)==="+"||t.charAt(c+1)==="-"?1:0;return zt(t.charAt(c+1+d))},i=n();let s=null;if(t.charAt(r)==="."){const c=t.charAt(r+1);(zt(c)||i!==""&&(!/[\p{L}_[]/u.test(c)||o(r+1)))&&(r++,s=n())}let a=null;if(o(r)){const c=t.charAt(r).toUpperCase()==="D"?"D":"E";r++;const d=r;(t.charAt(r)==="+"||t.charAt(r)==="-")&&r++,n(),a={marker:c,value:t.slice(d,r)}}const u=fn(t,r);return{kind:"decimal",integer:i,fraction:s,exponent:a,suffix:u,end:u?r+1:r}}var Sn=new Set(["print","write","input","get","put","seek","close","lock","unlock","width"]),al=new Set(["input","inputb"]),ct,Pr,Dt,Ft,St,Bn,oa,Ji,ul=(Ji=class{constructor(){B(this,Bn);B(this,ct,null);B(this,Pr,null);B(this,Dt,!0);B(this,Ft,null);B(this,St,[])}get atStatementStart(){return l(this,Dt)}observe(t){var r;const e=l(this,Dt);if(t.kind==="newline"||t.kind==="eof")l(this,St).length=0,k(this,Ft,null);else if(e&&t.kind==="word"&&!t.bracketed)k(this,Ft,Sn.has(t.lower)||t.lower==="open"||t.lower==="line"?t.lower:null);else if(t.kind==="punct"&&t.value==="("){const n=(r=l(this,ct))==null?void 0:r.token;l(this,St).push((n==null?void 0:n.kind)==="word"&&!n.bracketed&&al.has(n.lower))}else t.kind==="punct"&&t.value===")"&&l(this,St).pop();k(this,Pr,l(this,ct)),k(this,ct,{token:t,startsStatement:e}),k(this,Dt,h(this,Bn,oa).call(this,t,e))}fileNumberAllowed(){const t=l(this,ct);if(!t)return!1;const{token:e}=t;if(e.kind==="word"&&!e.bracketed){if(t.startsStatement)return Sn.has(e.lower);const r=l(this,Pr);return e.lower==="input"&&(r==null?void 0:r.startsStatement)===!0&&r.token.kind==="word"&&r.token.lower==="line"||e.lower==="as"&&l(this,Ft)==="open"}return e.kind==="punct"&&e.value===","?l(this,St).at(-1)??l(this,Ft)==="close":!1}keywordTakesFileNumber(t){if(l(this,Dt))return Sn.has(t);const e=l(this,ct);return t==="input"&&(e==null?void 0:e.startsStatement)===!0&&e.token.kind==="word"&&e.token.lower==="line"}},ct=new WeakMap,Pr=new WeakMap,Dt=new WeakMap,Ft=new WeakMap,St=new WeakMap,Bn=new WeakSet,oa=function(t,e){switch(t.kind){case"newline":return!0;case"punct":return t.value===":";case"word":return t.keyword==="then"||t.keyword==="else";case"number":return e&&t.lineStart&&t.radix===10&&t.integral;default:return!1}},Ji),cl={":=":":=","<>":"<>","<=":"<=",">=":">=","=<":"<=","=>":">=","><":"<>"},ll=new Set("(),;:.!#=<>+-*/\\^&"),dl={if:"if",elseif:"elseif",else:"else",end:"end",endif:"endif",const:"const"};function hl(t,e){const r=cl[t.slice(e,e+2)];if(r)return{value:r,length:2};const n=t.charAt(e);return ll.has(n)?{value:n,length:1}:null}function fl(t,e){const r=/^#[ \t]*([A-Za-z]+)/.exec(t.slice(e,e+16)),n=r!=null&&r[1]?dl[r[1].toLowerCase()]:void 0;return!r||!n||na(t.charAt(e+r[0].length))?null:{directive:n,length:r[0].length}}var pl=class{constructor(t,e,r,n){g(this,"source");g(this,"scanner");g(this,"maxTokens");g(this,"observe");g(this,"tokens",[]);g(this,"trivia",[]);g(this,"spaceBefore",!1);g(this,"afterContinuation",!1);g(this,"lineStart",!0);g(this,"continuations",0);g(this,"last",null);this.source=t,this.scanner=e,this.maxTokens=r,this.observe=n}span(t){return{start:t,end:this.scanner.position()}}push(t,e){if(this.tokens.length>=this.maxTokens)throw new ls("maxTokens",this.tokens.length+1,this.maxTokens);const r={...e,text:this.source.slice(t.offset,this.scanner.pos),span:this.span(t),spaceBefore:this.spaceBefore,afterContinuation:this.afterContinuation,lineStart:this.lineStart};this.tokens.push(r),this.observe(r),this.last=r,this.lineStart=r.kind==="newline",this.spaceBefore=!1,this.afterContinuation=!1,r.kind==="newline"&&(this.continuations=0)}addTrivia(t,e){const r=this.source.slice(e.offset,this.scanner.pos);this.trivia.push({kind:t,text:r,span:this.span(e)})}},ml=255,re,Nr,Mt,te,S,ia,pe,Et,sa,aa,oo,ua,ca,la,io,da,ha,fa,pa,Xi,gl=(Xi=class{constructor(t,e,r,n){B(this,S);g(this,"source");g(this,"options");g(this,"diagnostics");B(this,re);B(this,Nr);B(this,Mt,new ul);B(this,te);this.source=t,this.options=r,this.diagnostics=n,k(this,re,new tl(t,e)),k(this,Nr,new _c(r.dates)),k(this,te,new pl(t,l(this,re),r.limits.maxTokens,o=>l(this,Mt).observe(o)))}run(){for(;h(this,S,ia).call(this););return{tokens:l(this,te).tokens,trivia:l(this,te).trivia}}},re=new WeakMap,Nr=new WeakMap,Mt=new WeakMap,te=new WeakMap,S=new WeakSet,ia=function(){const t=l(this,re),e=t.peek(),r=t.position();return e===""?(l(this,te).last&&l(this,te).last.kind!=="newline"&&h(this,S,pe).call(this,r,{kind:"newline"}),h(this,S,pe).call(this,r,{kind:"eof"}),!1):(en(e)?(t.advance(),l(this,te).spaceBefore=!0):_t(e)?(t.skipLineBreak(),h(this,S,pe).call(this,r,{kind:"newline"})):e==="_"&&h(this,S,sa).call(this)?h(this,S,aa).call(this,r):e==="'"?h(this,S,oo).call(this,r,"comment"):e==='"'?h(this,S,ua).call(this,r):zt(e)||e==="."&&zt(t.peek(1))&&!h(this,S,ca).call(this)?h(this,S,io).call(this,r,sl(this.source,t.pos)):h(this,S,la).call(this,r)||(e==="["?h(this,S,da).call(this,r):ra(e)?h(this,S,ha).call(this,r):(e!=="#"||!h(this,S,fa).call(this,r))&&h(this,S,pa).call(this,r)),!0)},pe=function(t,e){l(this,te).push(t,e)},Et=function(t,e,r){this.diagnostics.add(t,e,l(this,te).span(r))},sa=function(){const{pos:t}=l(this,re),e=this.source.charAt(t-1);return(e===""||en(e)||_t(e))&&rl(this.source,t+1)},aa=function(t){const e=l(this,re);e.advanceBy(e.lineEnd()-e.pos),e.skipLineBreak(),l(this,te).addTrivia("continuation",t),++l(this,te).continuations===this.options.limits.maxLineContinuations+1&&h(this,S,Et).call(this,"too-many-line-continuations","Too many line continuations",t),l(this,te).spaceBefore=!0,l(this,te).afterContinuation=!0},oo=function(t,e){const r=l(this,re);for(;;){const n=r.lineEnd(),o=this.source.slice(r.pos,n);if(r.advanceBy(n-r.pos),!/(?:^|\s)_\s*$/.test(o)||!r.skipLineBreak())break}l(this,te).addTrivia(e,t)},ua=function(t){const e=l(this,re);e.advance();let r="",n=!1;for(;e.pos<this.source.length&&!_t(e.peek());){const o=e.peek();if(e.advance(),o==='"'){if(e.peek()!=='"'){n=!0;break}e.advance()}r+=o}n||h(this,S,Et).call(this,"unterminated-string",'Expected: "',t),h(this,S,pe).call(this,t,{kind:"string",value:r})},ca=function(){const t=l(this,te).last;return!l(this,te).spaceBefore&&((t==null?void 0:t.kind)==="word"||(t==null?void 0:t.kind)==="punct"&&t.value===")")},la=function(t){if(l(this,re).peek()!=="&")return!1;const e=il(this.source,l(this,re).pos);return e&&h(this,S,io).call(this,t,e),e!==null},io=function(t,e){l(this,re).advanceBy(e.end-l(this,re).pos);const r=Gc(e);r.error&&h(this,S,Et).call(this,r.error,Hc,t);const{value:n,bigValue:o,exact:i,literalType:s,radix:a,suffix:u,integral:c}=r;h(this,S,pe).call(this,t,{kind:"number",value:n,bigValue:o,exact:i,literalType:s,radix:a,suffix:u,integral:c})},da=function(t){const e=l(this,re),{source:r}=this;let n=e.pos+1;const o=Math.min(r.length,n+ml+1);for(;n<o&&r.charAt(n)!=="]"&&!_t(r.charAt(n));)n++;if(r.charAt(n)!=="]"){e.advance(),h(this,S,Et).call(this,"unterminated-identifier","Expected: ]",t),h(this,S,pe).call(this,t,{kind:"invalid"});return}const i=r.slice(e.pos+1,n);e.advanceBy(n+1-e.pos);const s=fn(r,e.pos);s&&e.advance();const a=i.toLowerCase();h(this,S,pe).call(this,t,{kind:"word",name:i,lower:a,suffix:s,bracketed:!0,keyword:null})},ha=function(t){const e=l(this,re),{source:r}=this;let n=e.pos+1;for(;n<r.length&&na(r.charAt(n));)n++;const o=r.slice(e.pos,n),i=o.toLowerCase(),s=r.charAt(n);if(i==="rem"&&(s===""||en(s)||_t(s))&&l(this,Mt).atStatementStart){h(this,S,oo).call(this,t,"rem");return}e.advanceBy(n-e.pos);const a=ic(i)??null;let u=fn(r,e.pos);u==="#"&&a!==null&&l(this,Mt).keywordTakesFileNumber(i)&&(u=null),u&&e.advance(),h(this,S,pe).call(this,t,{kind:"word",name:o,lower:i,suffix:u,bracketed:!1,keyword:u?null:a})},fa=function(t){const e=l(this,re),{source:r}=this,n=l(this,te).lineStart?fl(r,e.pos):null;if(n)return e.advanceBy(n.length),h(this,S,pe).call(this,t,{kind:"directive",directive:n.directive}),!0;if(l(this,Mt).fileNumberAllowed())return!1;const o=zc(r,e.pos);if(o<0)return!1;const i=l(this,Nr).read(r.slice(e.pos+1,o));return e.advanceBy(o+1-e.pos),i?h(this,S,pe).call(this,t,{kind:"date",value:Rc(i),parts:i}):(h(this,S,Et).call(this,"invalid-date","Syntax error",t),h(this,S,pe).call(this,t,{kind:"invalid"})),!0},pa=function(t){const e=l(this,re),r=hl(this.source,e.pos);if(r)e.advanceBy(r.length),h(this,S,pe).call(this,t,{kind:"punct",value:r.value});else{const n=this.source.codePointAt(e.pos)??0;e.advanceBy(n>65535?2:1),h(this,S,Et).call(this,"invalid-character","Invalid character",t),h(this,S,pe).call(this,t,{kind:"invalid"})}},Xi);function bl(t,e,r,n){return new gl(t,e,r,n).run()}var ma=Object.freeze({offset:0,line:1,column:1}),ga=class{constructor(t,e={},r){g(this,"source");g(this,"options");g(this,"diagnostics");this.source=t,this.options=Pu(e);const{limits:n}=this.options;if(t.length>n.maxSourceLength)throw new ls("maxSourceLength",t.length,n.maxSourceLength);this.diagnostics=new $c(r??n.maxDiagnostics)}lex(t=ma){return bl(this.source,t,this.options,this.diagnostics)}};function Cl(t,e={}){var f;const r=new ga(t,e),{diagnostics:n}=r,{limits:o}=r.options,{header:i,end:s}=fs(t,n,o),a=r.lex(s),u=new Tc(Mu(e.constants),n,o).run(a.tokens,s),c=new Us(u.tokens,n,o).module.parseMembers(),d=p=>u.inactiveRanges.some(m=>Uu(m,p.start.offset));return{module:{kind:"Module",span:{start:ma,end:((f=a.tokens.at(-1))==null?void 0:f.span.end)??s},moduleKind:e.moduleKind??ju({header:i,members:c}),name:ps(c,"vb_name"),header:i,members:c,trivia:a.trivia.filter(p=>!d(p.span)),directives:u.directives,inactiveRanges:u.inactiveRanges},diagnostics:n.finish().filter(p=>!d(p.span))}}var vl=new Set(["=","<>","<",">","<=",">=","+","-","*","/","\\","^","&",":="]);function El(t,e={}){const r=new ga(t,e,1),{header:n,end:o}=fs(t,r.diagnostics,r.options.limits),{tokens:i,trivia:s}=r.lex(o),a=[];n&&a.push({kind:"header",span:n.span});for(const u of i){let c=null;switch(u.kind){case"word":u.keyword===null?c="identifier":Bs.has(u.keyword)?c="type":c=ys.has(u.keyword)&&u.keyword!=="me"?"identifier":"keyword";break;case"number":case"string":case"date":case"directive":case"invalid":c=u.kind;break;case"punct":c=vl.has(u.value)?"operator":"punctuation"}c&&a.push({kind:c,span:u.span})}for(const u of s)a.push({kind:u.kind==="continuation"?"continuation":"comment",span:u.span});return a.sort((u,c)=>u.span.start.offset-c.span.start.offset)}var xl=new Map(["Auto_Open","Auto_Close","Auto_Activate","Auto_Deactivate","AutoOpen","AutoClose","AutoExec","AutoNew","AutoExit"].map(t=>[t.toLowerCase(),t])),Bl=new Map(["AutoExec","AutoOpen","AutoNew","AutoClose","AutoExit"].map(t=>[t.toLowerCase(),t])),wl=/^(Workbook|Worksheet|Chart|Document|Presentation)_([A-Za-z]\w*)$/i,yl=new Map(["Change","GotFocus","Layout","Painted","Resize"].map(t=>[t.toLowerCase(),t])),kl=/^([A-Za-z]\w*)_([A-Za-z]+)$/,Lr,Ue,ba,Ca,va,Ea,Zi,Al=(Zi=class{constructor(t,e,r,n){B(this,Ue);g(this,"moduleKind");g(this,"moduleName");g(this,"host");B(this,Lr);this.moduleKind=e,this.moduleName=r,this.host=n;const o=[];for(const i of t)if(i.kind==="VariableDeclaration")for(const s of i.declarators)s.withEvents&&o.push(s.name.name);k(this,Lr,o.sort((i,s)=>s.length-i.length))}detect(t){if(t.procedureKind!=="Sub")return null;const e=t.name.name;return h(this,Ue,ba).call(this,e)??h(this,Ue,Ca).call(this,e)??h(this,Ue,va).call(this,e)??h(this,Ue,Ea).call(this,e)}},Lr=new WeakMap,Ue=new WeakSet,ba=function(t){const{moduleKind:e,moduleName:r}=this,n=t.toLowerCase(),o=xl.get(n);if(o&&(e==="standard"||e==="document")){const s=!(this.host==="excel"&&e==="document"&&o.startsWith("Auto_"));return{kind:"auto-macro",object:r??"",event:o,runs:s}}const i=r?Bl.get(r.toLowerCase()):void 0;return i&&n==="main"&&e==="standard"?{kind:"auto-macro",object:i,event:"Main",runs:!0}:null},Ca=function(t){if(this.moduleKind==="standard")return null;const e=t.toLowerCase();for(const r of l(this,Lr)){const n=`${r.toLowerCase()}_`;if(e.startsWith(n)&&e.length>n.length)return{kind:"withevents-handler",object:r,event:t.slice(n.length),runs:!0}}return null},va=function(t){const e=wl.exec(t);if(!e||this.moduleKind!=="document")return null;const r=e[1]??"";return{kind:"document-event",object:r.charAt(0).toUpperCase()+r.slice(1).toLowerCase(),event:e[2]??"",runs:!0}},Ea=function(t){const e=kl.exec(t),r=e!=null&&e[2]?yl.get(e[2].toLowerCase()):void 0;return!e||!r||this.moduleKind!=="document"?null:{kind:"control-event",object:e[1]??"",event:r,runs:!0}},Zi),Dl={excel:{documentMacros:!0,qualifyDocumentMacros:!0},word:{documentMacros:!0,qualifyDocumentMacros:!1},powerpoint:{documentMacros:!1,qualifyDocumentMacros:!1},visio:{documentMacros:!0,qualifyDocumentMacros:!1},generic:{documentMacros:!0,qualifyDocumentMacros:!1}},Yt,Or,Qi,Fl=(Qi=class{constructor(t,e,r,n){g(this,"moduleKind");g(this,"moduleName");B(this,Yt);B(this,Or);this.moduleKind=e,this.moduleName=r,k(this,Yt,Dl[t]),k(this,Or,e==="standard"&&!n||e==="document"&&l(this,Yt).documentMacros)}macroName(t){const e=t.parameters.every(r=>r.optional&&!r.paramArray);return!l(this,Or)||t.kind!=="Sub"||t.scope==="Private"||!e?null:this.moduleKind==="document"&&l(this,Yt).qualifyDocumentMacros&&this.moduleName?`${this.moduleName}.${t.name}`:t.name}},Yt=new WeakMap,Or=new WeakMap,Qi);function Sl(t){var e;return{name:t.name.name,optional:t.optional,passing:t.passing??"ByRef",paramArray:t.paramArray,isArray:t.isArray,type:((e=t.asClause)==null?void 0:e.type.name)??null,hasDefault:t.defaultValue!==null}}function Ml(t,e={}){var c;const r=typeof t=="string"?Cl(t,e.parse).module:t,n=e.moduleKind??r.moduleKind,o=e.moduleName??r.name,i=e.host??"generic",s=new Fl(i,n,o,r.members.some(d=>d.kind==="OptionPrivateModule")),a=new Al(r.members,n,o,i),u=[];for(const d of r.members){if(d.kind!=="ProcedureDeclaration")continue;const f=d.scope??"Public",p=d.name.name,m=s.macroName({kind:d.procedureKind,scope:f,name:p,parameters:d.parameters});u.push({name:p,kind:d.procedureKind,scope:f,isStatic:d.isStatic,span:d.span,nameSpan:d.name.span,parameters:d.parameters.map(Sl),returnType:((c=d.returnType)==null?void 0:c.type.name)??null,isMacro:m!==null,macroName:m,autoExec:a.detect(d)})}return u}function Tl(t){try{return El(t).map(e=>({kind:e.kind,start:e.span.start.offset,end:e.span.end.offset}))}catch{return[]}}var $l={Sub:"Sub",Function:"Function",PropertyGet:"Property Get",PropertyLet:"Property Let",PropertySet:"Property Set"};function Il(t,e,r){let n;try{n=Ml(t,{moduleKind:e.kind,moduleName:e.name,host:r})}catch{return[]}return n.map(o=>({name:o.name,kind:$l[o.kind],scope:o.scope,line:o.span.start.line,parameters:o.parameters.length,isMacro:o.isMacro,...o.macroName?{macroName:o.macroName}:{},...o.autoExec?{autoExec:{kind:o.autoExec.kind,object:o.autoExec.object,event:o.autoExec.event}}:{}}))}function Pl(t,e){const r=[];for(const n of e)n.isMacro&&r.push({name:n.macroName??n.name,qualifiedName:`${t}.${n.name}`,module:t,procedure:n.name});return r}var Nl=new Set(`call case close const declare defbool defbyte defcur defdate defdbl defdec defint deflng
	deflnglng deflngptr defobj defsng defstr defvar dim do else elseif end endif enum erase event
	exit for friend function get global gosub goto if implements input let lock loop lset next on
	open option print private public put raiseevent redim resume return rset seek select set static
	stop sub type unlock wend while with write any as byref byval each in new shared until withevents
	optional paramarray preserve spc tab then to addressof and eqv imp is like mod not or typeof xor
	array circle inputb lbound scale ubound boolean byte currency date decimal double integer long
	longlong longptr single string variant true false nothing empty null abs cbool cbyte ccur cdate
	cdbl cdec cint clng clnglng clngptr csng cstr cvar cverr debug doevents fix int len lenb me pset
	sgn attribute cdecl lineinput rem`.split(/\s+/)),Ll=new RegExp("^\\p{L}[\\p{L}\\p{Nd}_]*$","u"),xa=31,Ol={empty:"A module needs a name.","too-long":`A module name has at most ${xa} characters.`,"invalid-characters":"A module name starts with a letter and holds only letters, digits and underscores.",reserved:"A module cannot be named after a VBA keyword.",duplicate:"Name conflicts with existing module, project, or object library.","conflicts-with-project":"Name conflicts with existing module, project, or object library.","conflicts-with-reference":"Name conflicts with existing module, project, or object library."},Ba=t=>Ol[t],Rl=t=>Nl.has(t.toLowerCase());function wa(t,e={}){if(t.length===0)return"empty";if(t.length>xa)return"too-long";if(!Ll.test(t))return"invalid-characters";if(Rl(t))return"reserved";const r=t.toLowerCase();for(const n of e.modules??[])if(n.toLowerCase()===r)return"duplicate";if(e.project!==void 0&&e.project.toLowerCase()===r)return"conflicts-with-project";for(const n of e.references??[])if(n.toLowerCase()===r)return"conflicts-with-reference"}function Vl(t,e){const r=new Set([...e.modules??[],...e.references??[],e.project??""].map(n=>n.toLowerCase()));for(let n=1;n<=r.size+1;n++){const o=`${t}${n}`;if(!r.has(o.toLowerCase()))return o}return`${t}${r.size+2}`}var F=class extends Error{constructor(e,r){super(r);g(this,"code");this.name="VbaError",this.code=e}},so=Object.freeze({maxStreamBytes:16*1024*1024,maxTotalBytes:64*1024*1024,maxModules:2048,maxReferences:1024,maxRecordBytes:64*1024,maxEntries:8192,maxDepth:32}),jl=(t,e)=>{if(typeof e!="number"||!Number.isInteger(e)||e<0)throw new F("invalid-model",`VBA limit ${t} must be a non-negative integer`);return e};function Ul(t={}){const e={...so};for(const r of Object.keys(so)){const n=t[r];n!==void 0&&(e[r]=jl(r,n))}return Object.freeze(e)}var Jt,es,_l=(es=class{constructor(t){g(this,"limits");B(this,Jt,0);this.limits=t}charge(t,e){if(k(this,Jt,l(this,Jt)+t),l(this,Jt)>this.limits.maxTotalBytes)throw new F("limit-exceeded",`VBA project exceeds maxTotalBytes while reading ${e}`)}get remaining(){return Math.max(0,this.limits.maxTotalBytes-l(this,Jt))}},Jt=new WeakMap,es);function Nt(t){const e=Object.prototype.toString.call(t);if(ArrayBuffer.isView(t))return e!=="[object Uint8Array]"?void 0:t instanceof Uint8Array?t:new Uint8Array(t.buffer,t.byteOffset,t.byteLength);if(e==="[object ArrayBuffer]")return new Uint8Array(t)}var $e=4096,ya=4098,Wl=256,ze=t=>{throw new F("malformed-compression",t)};function ao(t){let e=0;for(;1<<e<t;)e++;return Math.max(e,4)}function zl(t,e={}){const r=e.maxBytes??so.maxStreamBytes,n=Nt(t)??ze("Compressed container must be a Uint8Array");(n.length<1||n[0]!==1)&&ze("Compressed container signature byte must be 0x01");let o=new Uint8Array(Math.min(r,Math.max($e,n.length*2))),i=0;const s=u=>{const c=i+u;if(c>r)throw new F("limit-exceeded",`Decompressed VBA data exceeds ${r} bytes`);if(c<=o.length)return;const d=new Uint8Array(Math.min(r,Math.max(c,o.length*2)));d.set(o.subarray(0,i)),o=d};let a=1;for(;a<n.length;){const u=a;u+2>n.length&&ze("Truncated compressed chunk header");const c=n[u]|n[u+1]<<8,d=(c&4095)+3;(c>>12&7)!==3&&ze("Compressed chunk signature must be 0b011");const f=(c&32768)!==0,p=Math.min(n.length,u+d),m=i;if(a=u+2,!f){d!==ya&&ze("Raw chunk size must be 4096 bytes"),a+$e>n.length&&ze("Truncated raw chunk"),s($e),o.set(n.subarray(a,a+$e),i),i+=$e,a+=$e;continue}for(;a<p;){const b=n[a++];for(let E=0;E<8&&a<p;E++){if((b&1<<E)===0){s(1),o[i++]=n[a++];continue}a+2>p&&ze("Truncated copy token");const C=n[a]|n[a+1]<<8;a+=2;const x=i-m,D=ao(x),$=65535>>D,M=(C&$)+3,q=((C&~$&65535)>>16-D)+1;q>x&&ze("Copy token refers before the chunk start"),x+M>$e&&ze("Copy token overruns the 4096-byte chunk"),s(M);for(let V=0;V<M;V++)o[i+V]=o[i-q+V];i+=M}}a=p}return o.slice(0,i)}var Hl=class{constructor(t){g(this,"bytes");this.bytes=new Uint8Array(t)}ensure(t){if(t<=this.bytes.length)return;const e=new Uint8Array(Math.max(t,this.bytes.length*2));e.set(this.bytes),this.bytes=e}},Ko=(t,e)=>(t[e]<<16|t[e+1]<<8|t[e+2])>>>0;function ql(t,e,r,n){const o=n+ya,i=Math.min(t.length,e+$e);r.ensure(o);const s=r.bytes;let a=n+2,u=e;const c=new Map,d=new Int32Array(i-e).fill(-1);let f=e;const p=x=>{for(;f<x;f++){if(f+3>i)continue;const D=Ko(t,f);d[f-e]=c.get(D)??-1,c.set(D,f)}},m=()=>{if(p(u),u+3>i)return{offset:0,length:0};const x=(65535>>ao(u-e))+3,D=Math.min(i-u,x);let $=0,M=-1,q=0;for(let V=c.get(Ko(t,u))??-1;V>=e&&q<Wl;V=d[V-e],q++){let _=0;for(;_<D&&t[u+_]===t[V+_];)_++;if(_>$&&($=_,M=V,_===D))break}return $<3?{offset:0,length:0}:{offset:u-M,length:$}};for(;u<i&&a<o;){const x=a++;let D=0;for(let $=0;$<8;$++){if(!(u<i&&a<o))continue;const M=m();if(M.offset!==0)if(a+1<o){const q=ao(u-e),V=M.offset-1<<16-q|M.length-3;s[a]=V&255,s[a+1]=V>>8&255,D|=1<<$,a+=2,u+=M.length}else a=o;else a<o?s[a++]=t[u++]:a=o}s[x]=D}let b=1;u<i&&(b=0,s.fill(0,n+2,n+2+$e),s.set(t.subarray(e,i),n+2),a=n+2+$e);const C=a-n-3&4095|12288|b<<15;return s[n]=C&255,s[n+1]=C>>8,a}function Go(t){const e=Nt(t);if(!e)throw new F("invalid-model","Input must be a Uint8Array");const r=new Hl(Math.max(16,Math.ceil(e.length*1.15)+8));r.bytes[0]=1;let n=1;for(let o=0;o<e.length;o+=$e)n=ql(e,o,r,n);return r.bytes.slice(0,n)}var ka=[8364,129,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,141,381,143,144,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,157,382,376],Kl=new Map(ka.map((t,e)=>[t,128+e]));function Gl(t){return t>=128&&t<=159?ka[t-128]:t}function Yl(t){let e="";for(const r of t)e+=String.fromCodePoint(Gl(r));return e}function Jl(t){return t<=127||t>=160&&t<=255?t:Kl.get(t)}function Yo(t){const e=[];for(const r of t){const n=r.codePointAt(0),o=Jl(n);if(o===void 0)return;e.push(o)}return Uint8Array.from(e)}var Xl={866:"ibm866",874:"windows-874",932:"shift_jis",936:"gbk",949:"euc-kr",950:"big5",1250:"windows-1250",1251:"windows-1251",1252:"windows-1252",1253:"windows-1253",1254:"windows-1254",1255:"windows-1255",1256:"windows-1256",1257:"windows-1257",1258:"windows-1258",1e4:"macintosh",10007:"x-mac-cyrillic",20127:"windows-1252",20866:"koi8-r",21866:"koi8-u",28591:"windows-1252",28592:"iso-8859-2",28595:"iso-8859-5",28597:"iso-8859-7",28605:"iso-8859-15",54936:"gb18030",65001:"utf-8"},Zl=new Set([932,936,949,950,54936]),Aa=54936,Mn=new Map;function Do(t){if(Mn.has(t))return Mn.get(t);let e=null;const r=Xl[t];if(r)try{e=new TextDecoder(r,{ignoreBOM:!0})}catch{e=null}return Mn.set(t,e),e}function Ql(t){return t===1252||Do(t)!==null}function cr(t,e){if(!t.length)return"";const r=e===1252?null:Do(e);return r?r.decode(t):Yl(t)}function ed(t){const e=t.codePointAt(0);if(e<65536)return;let r=e-65536+189e3;const n=r%10+48;r=Math.floor(r/10);const o=r%126+129;return r=Math.floor(r/126),[Math.floor(r/10)+129,r%10+48,o,n]}var Jo=new Map;function td(t,e){const r=Jo.get(t);if(r)return r;const n=new Map,o=(i,s)=>{i.length&&!i.includes("�")&&[...i].length===1&&!n.has(i)&&n.set(i,s)};for(let i=0;i<256;i++)o(e.decode(Uint8Array.of(i)),[i]);if(Zl.has(t))for(let i=129;i<255;i++)for(let s=64;s<255;s++)o(e.decode(Uint8Array.of(i,s)),[i,s]);if(t===Aa)for(let i=129;i<=132;i++)for(let s=48;s<=57;s++)for(let a=129;a<=254;a++)for(let u=48;u<=57;u++)o(e.decode(Uint8Array.of(i,s,a,u)),[i,s,a,u]);return Jo.set(t,n),n}function Lt(t,e,r=!1){if(!t.length)return new Uint8Array;if(e===65001)return new TextEncoder().encode(t);const n=e===1252?null:Do(e);if(!n){const s=Yo(t);if(s)return s;if(!r)throw new F("unencodable-text",`Text cannot be encoded in code page ${e}`);return Uint8Array.from([...t],a=>{var u;return((u=Yo(a))==null?void 0:u[0])??63})}const o=td(e,n),i=[];for(const s of t){const a=o.get(s)??(e===Aa?ed(s):void 0);if(a)i.push(...a);else if(r)i.push(63);else throw new F("unencodable-text",`Character U+${s.codePointAt(0).toString(16).toUpperCase()} cannot be encoded in code page ${e}`)}return Uint8Array.from(i)}var rd=4096;function nd(t){if(t.length%2||t.length>rd*2||!/^[0-9A-Fa-f]*$/.test(t))return;const e=new Uint8Array(t.length/2);for(let r=0;r<e.length;r++)e[r]=Number.parseInt(t.slice(r*2,r*2+2),16);return e}function Tn(t){const e=nd(t);if(!e||e.length<7)return;const r=e[0],n=e[1],o=e[2],i=r^n,s=r^o;let a=s,u=o,c=n,d=3;const f=()=>{if(d>=e.length)return;const E=e[d++],C=(E^c+a&255)&255;return c=u,u=E,a=C,C},p=(r&6)/2;for(let E=0;E<p;E++)if(f()===void 0)return;let m=0;for(let E=0;E<4;E++){const C=f();if(C===void 0)return;m+=C*2**(8*E)}if(m!==e.length-d)return;const b=new Uint8Array(m);for(let E=0;E<m;E++)b[E]=f();return{seed:r,version:i,projectKey:s,data:b}}function Da(t){let e=0;for(let r=0;r<t.length;r++)e=e+(t.charCodeAt(r)&255)&255;return e}function $n(t,e,r){const n=[],o=r&255,i=Da(e),s=o^2,a=o^i;n.push(o,s,a);let u=i,c=a,d=s;const f=p=>{const m=(p^d+u&255)&255;n.push(m),d=c,c=m,u=p};for(let p=0;p<(o&6)/2;p++)f(7);for(let p=0;p<4;p++)f(Math.floor(t.length/2**(8*p))&255);for(const p of t)f(p);return n.map(p=>p.toString(16).toUpperCase().padStart(2,"0")).join("")}function Fa(t,e,r){const n=Tn(t),o=Tn(e),i=Tn(r),s=n&&n.data.length===4?(n.data[0]|n.data[1]<<8|n.data[2]<<16|n.data[3]<<24)>>>0:void 0,a=o?!(o.data.length===1&&o.data[0]===0):void 0,u=i&&i.data.length===1?i.data[0]!==0:void 0;return{cmg:t,dpb:e,gc:r,locked:a===!0||u===!1||s!==void 0&&s!==0,...s===void 0?{}:{protectionState:s},...a===void 0?{}:{passwordProtected:a},...u===void 0?{}:{visible:u}}}function od(t){const e=Da(t),r=$n(new Uint8Array(4),t,e+23&255),n=$n(new Uint8Array(1),t,e+46&255),o=$n(Uint8Array.of(255),t,e+69&255);return Fa(r,n,o)}var id=new Set([16,33,34,37,40,43]),Fo=new TextDecoder("utf-16le",{ignoreBOM:!0}),ye=t=>{throw new F("malformed-dir",t)},yr=class{constructor(t,e){g(this,"bytes");g(this,"limits");g(this,"at",0);this.bytes=t,this.limits=e}get done(){return this.at>=this.bytes.length}need(t){this.at+t>this.bytes.length&&ye(`Truncated dir stream at offset ${this.at}`)}peek(){return this.at+2<=this.bytes.length?this.bytes[this.at]|this.bytes[this.at+1]<<8:void 0}u16(){this.need(2);const t=this.bytes[this.at]|this.bytes[this.at+1]<<8;return this.at+=2,t}u32(){this.need(4);const t=this.bytes,e=this.at;return this.at+=4,(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0}take(t){if(t>this.limits.maxRecordBytes)throw new F("limit-exceeded",`dir record of ${t} bytes exceeds maxRecordBytes`);this.need(t);const e=this.bytes.subarray(this.at,this.at+t);return this.at+=t,e}record(){const t=this.u16();return id.has(t)?(this.u32(),{id:t,data:new Uint8Array}):t===9?(this.u32(),{id:t,data:this.take(6)}):{id:t,data:this.take(this.u32())}}expect(t){const e=this.record();return e.id!==t&&ye(`Expected dir record 0x${t.toString(16)}, found 0x${e.id.toString(16)}`),e.data}sized(){return this.take(this.u32())}},uo=(t,e=0)=>t.length>=e+2?t[e]|t[e+1]<<8:ye("Short dir record"),pn=(t,e=0)=>t.length>=e+4?(t[e]|t[e+1]<<8|t[e+2]<<16|t[e+3]<<24)>>>0:ye("Short dir record");function sd(t){const e=n=>t[n].toString(16).toUpperCase().padStart(2,"0"),r=n=>n.map(e).join("");return`{${r([3,2,1,0])}-${r([5,4])}-${r([7,6])}-${r([8,9])}-${r([10,11,12,13,14,15])}}`}function ad(t,e){const r=new yr(t,e),n=[],o={},i={};let s;const a=new Set([22,51,47,13,14,15]);for(let b=0;;b++){const E=r.peek();if(E===void 0&&ye("dir stream ends before PROJECTMODULES"),a.has(E))break;b>64&&ye("Too many PROJECTINFORMATION records");const C=r.record();[1,74,2,20,7,8].includes(C.id)?i[C.id]=pn(C.data):C.id===3?i[3]=uo(C.data):C.id===9?s=C.data:[4,5,64,6,61,12,60].includes(C.id)?o[C.id]=C.data:n.push(`Skipped unknown dir record 0x${C.id.toString(16)}`)}i[1]===void 0&&ye("dir stream has no PROJECTSYSKIND record");const u=i[3]??1252;i[3]===void 0&&n.push("dir stream has no PROJECTCODEPAGE record; assumed 1252");const c=b=>b?cr(b,u):"",d=(b,E)=>b&&b.length?Fo.decode(b):c(E),f={sysKind:i[1],lcid:i[2]??1033,lcidInvoke:i[20]??1033,codePage:u,name:c(o[4]),docString:d(o[64],o[5]),helpFile:c(o[6]),helpContext:i[7]??0,libFlags:i[8]??0,versionMajor:s?pn(s):1,versionMinor:s?uo(s,4):0,constants:d(o[60],o[12]),...i[74]===void 0?{}:{compatVersion:i[74]}},p=ud(r,c,n),m=cd(r,c,n);return{info:f,references:p,modules:m,diagnostics:n}}function ud(t,e,r){const n=[];let o;const i=()=>{const a=t.expect(22);let u=e(a);if(t.peek()===62){const c=t.expect(62);c.length&&(u=Fo.decode(c))}return u},s=a=>{if(n.length>=t.limits.maxReferences)throw new F("limit-exceeded","dir stream exceeds maxReferences");o!==void 0&&(a.name=o),n.push(a),o=void 0};for(;;){const a=t.peek();if(a===void 0&&ye("dir stream ends inside PROJECTREFERENCES"),a===15)break;if(a===22){o=i();continue}if(t.u16(),a===51){const u=e(t.sized());if(t.peek()!==47){s({kind:"original",libidOriginal:u});continue}t.u16(),s(Xo(t,e,i,u))}else if(a===47)s(Xo(t,e,i));else if(a===13){const u=new yr(t.sized(),t.limits),c=e(u.sized());s({kind:"registered",libid:c})}else if(a===14){const u=new yr(t.sized(),t.limits),c=e(u.sized()),d=e(u.sized());s({kind:"project",libidAbsolute:c,libidRelative:d,majorVersion:u.u32(),minorVersion:u.u16()})}else ye(`Unknown reference record 0x${a.toString(16)}`)}return o!==void 0&&r.push("REFERENCENAME without a reference record"),n}function Xo(t,e,r,n){const o=new yr(t.sized(),t.limits),i=e(o.sized()),s=t.peek()===22?r():void 0;t.u16()!==48&&ye("REFERENCECONTROL is missing its 0x0030 extended record");const a=new yr(t.sized(),t.limits),u=e(a.sized());a.u32(),a.u16();const c=sd(a.take(16)),d=a.u32();return{kind:"control",libidTwiddled:i,libidExtended:u,originalTypeLib:c,cookie:d,...n===void 0?{}:{libidOriginal:n},...s===void 0?{}:{extendedName:s}}}function cd(t,e,r){const n=uo(t.expect(15));if(n>t.limits.maxModules)throw new F("limit-exceeded",`dir stream declares ${n} modules, over maxModules`);t.peek()===19&&t.record();const o=[];for(let i=0;i<n;i++){const s={};let a=33,u=!1,c=!1;for(let p=0;;p++){p>64&&ye("MODULE record has no terminator");const m=t.record();if(m.id===43)break;m.id===33||m.id===34?a=m.id:m.id===37?u=!0:m.id===40?c=!0:[25,71,26,50,28,72,49,30,44].includes(m.id)?s[m.id]=m.data:r.push(`Skipped unknown module record 0x${m.id.toString(16)}`)}const d=(p,m)=>p&&p.length?Fo.decode(p):e(m),f=d(s[71],s[25]);f||ye(`Module ${i} has no MODULENAME`),s[49]||ye(`Module ${f} has no MODULEOFFSET`),o.push({name:f,streamName:d(s[50],s[26])||f,docString:d(s[72],s[28]),helpContext:s[30]?pn(s[30]):0,readOnly:u,private:c,typeId:a,textOffset:pn(s[49])})}return t.peek()===16?t.record():r.push("dir stream has no terminator record"),o}var ld=t=>t.length>=2&&t.startsWith('"')&&t.endsWith('"')?t.slice(1,-1):t,dd=new Map([["document","document"],["module","procedural"],["class","class"],["baseclass","designer"]]),hd=new Map([["id","id"],["helpfile","helpFile"],["exename32","exeName32"],["name","name"],["helpcontextid","helpContextId"],["description","description"],["versioncompatible32","versionCompatible32"],["cmg","cmg"],["dpb","dpb"],["gc","gc"]]);function fd(t,e,r){const n=cr(t,e),o={id:"",items:[],packages:[],extraProperties:[],hostExtenders:[],workspace:[],extraSections:[]};let i="properties";for(const s of n.split(/\r\n|\r|\n/)){if(s.length>r.maxRecordBytes)throw new F("limit-exceeded","PROJECT line exceeds maxRecordBytes characters");const a=/^\s*\[(.*)\]\s*$/.exec(s);if(a){const b=a[1].trim().toLowerCase();i=b==="host extender info"?"host":b==="workspace"?"workspace":"other",i==="other"&&o.extraSections.push(s);continue}if(i==="other"){o.extraSections.push(s);continue}if(!s.trim())continue;if(i==="host"){o.hostExtenders.push(s);continue}if(i==="workspace"){o.workspace.push(s);continue}const u=s.indexOf("=");if(u<=0){o.extraProperties.push(s);continue}const c=s.slice(0,u),d=s.slice(u+1),f=c.trim().toLowerCase(),p=dd.get(f),m=hd.get(f);if(p==="document"){const b=d.lastIndexOf("/");o.items.push(b<0?{kind:p,name:d}:{kind:p,name:d.slice(0,b),documentTypeLibVersion:d.slice(b+1)})}else p?o.items.push({kind:p,name:d}):f==="package"?o.packages.push(d):m?o[m]=ld(d):o.extraProperties.push(s)}if(!o.id)throw new F("malformed-project","PROJECT stream has no ID property");return o}var pd=/^\{[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}\}$/,Zo=t=>!/["\r\n]/.test(t),Ae=(t,e,r)=>{if(/[\r\n]/.test(t)||r&&t.includes('"'))throw new F("invalid-model",`${e} cannot contain line breaks${r?" or double quotes":""}`);return t};function md(t){if(!pd.test(t.projectId))throw new F("invalid-model",`Project ID ${JSON.stringify(t.projectId)} must be a braced GUID`);const e=[`ID="${t.projectId}"`],r=c=>t.modules.filter(d=>d.kind===c);for(const c of r("document"))e.push(`Document=${c.name}/${Ae(c.documentTypeLibVersion??"&H00000000","DocTlibVer",!1)}`);for(const c of r("procedural"))e.push(`Module=${c.name}`);for(const c of r("class"))e.push(`Class=${c.name}`);for(const c of t.packages)e.push(`Package=${Ae(c,"Package",!1)}`);for(const c of r("designer"))e.push(`BaseClass=${c.name}`);const{info:n}=t;n.helpFile&&Zo(n.helpFile)&&e.push(`HelpFile="${n.helpFile}"`),t.exeName32!==void 0&&e.push(`ExeName32="${Ae(t.exeName32,"ExeName32",!0)}"`),e.push(`Name="${Ae(n.name,"Project name",!0)}"`),e.push(`HelpContextID="${n.helpContext}"`),n.docString&&Zo(n.docString)&&e.push(`Description="${n.docString}"`),t.versionCompatible32!==void 0&&e.push(`VersionCompatible32="${Ae(t.versionCompatible32,"VersionCompatible32",!0)}"`);for(const c of t.extraProperties)e.push(Ae(c,"PROJECT property",!1));const{cmg:o,dpb:i,gc:s}=t.protection;e.push(`CMG="${Ae(o,"CMG",!0)}"`,`DPB="${Ae(i,"DPB",!0)}"`,`GC="${Ae(s,"GC",!0)}"`),e.push("","[Host Extender Info]",...t.hostExtenders.map(c=>Ae(c,"Host extender",!1)));const a=new Set(t.modules.map(c=>c.name.toLowerCase())),u=t.workspace.filter(c=>a.has(c.slice(0,Math.max(0,c.indexOf("="))).trim().toLowerCase()));e.push("","[Workspace]",...u.map(c=>Ae(c,"Workspace",!1)));for(const c of t.extraSections)e.push(Ae(c,"PROJECT section",!1));return Lt(`${e.join(`\r
`)}\r
`,n.codePage)}function gd(t,e,r){const n=new Map;let o=0;for(;o+1<t.length&&!(t[o]===0&&t[o+1]===0);){if(n.size>=r.maxModules)throw new F("limit-exceeded","PROJECTwm exceeds maxModules");const i=t.indexOf(0,o);if(i<0)throw new F("malformed-project","Unterminated PROJECTwm module name");const s=cr(t.subarray(o,i),e);let a=i+1;for(;a+1<t.length&&!(t[a]===0&&t[a+1]===0);)a+=2;if(a+1>=t.length)throw new F("malformed-project","Unterminated PROJECTwm Unicode name");n.set(s,new TextDecoder("utf-16le",{ignoreBOM:!0}).decode(t.subarray(i+1,a))),o=a+2}return n}function bd(t){const e=[];for(const r of t.modules){e.push(...Lt(r.name,t.info.codePage,!0),0);for(let n=0;n<r.name.length;n++){const o=r.name.charCodeAt(n);e.push(o&255,o>>8)}e.push(0,0)}return e.push(0,0),Uint8Array.from(e)}var co=new Uint8Array([208,207,17,224,161,177,26,225]),ve=4294967294,Sa=4294967295,Cd=4294967293,vd=4294967292,He=4294967290,lo=0,or=1,je=2,we=4294967295,Ie=5,yt=128,N=class extends Error{constructor(t){super(t),this.name="Ole2ParseError"}},Ma=116444736000000000n,Qo=0xffffffffffffffffn;function ho(t){if(t===0n)return;const e=t-Ma,r=e>=0n?e/10000n:(e-9999n)/10000n,n=new Date(Number(r));return Number.isNaN(n.getTime())?void 0:n}function ei(t,e,r,n){if(n!==void 0&&(typeof n!="bigint"||n<0n||n>Qo))throw new Error("CFB FILETIME must be an unsigned 64-bit bigint");const o=n===void 0?void 0:ho(n);if(n!==void 0&&(r===void 0||r.getTime()===(o==null?void 0:o.getTime()))){t.setBigUint64(e,n,!0);return}if(r===void 0)return;if(!Number.isFinite(r.getTime()))throw new Error("Invalid CFB timestamp");const i=BigInt(r.getTime())*10000n+Ma;if(i<0n||i>Qo)throw new Error("CFB timestamp is outside FILETIME range");t.setBigUint64(e,i,!0)}function Ed(t,e,r,n){const o=new DataView(t.buffer,t.byteOffset+e*yt,yt),i=o.getUint16(64,!0),s=o.getUint8(66),a=i>=2&&i<=64&&i%2===0&&o.getUint16(i-2,!0)===0;let u="";if(a)for(let m=0;m<i-2;m+=2)u+=String.fromCharCode(o.getUint16(m,!0));const c=m=>{const b=o.getUint32(m,!0);return b===we?-1:b},d=o.getUint32(120,!0),f=o.getUint32(124,!0);let p=d;return r===4?p=d+f*4294967296:f!==0&&s!==lo&&n.push({code:"size-high-bits",message:`Ignored v3 stream-size high bits on directory entry ${e}`}),{id:e,type:s,nameValid:a,entry:{id:e,name:u,type:s,color:o.getUint8(67),leftSiblingId:c(68),rightSiblingId:c(72),childId:c(76),clsid:new Uint8Array(o.buffer.slice(o.byteOffset+80,o.byteOffset+96)),stateBits:o.getUint32(96,!0),created:ho(o.getBigUint64(100,!0)),modified:ho(o.getBigUint64(108,!0)),createdFileTime:o.getBigUint64(100,!0),modifiedFileTime:o.getBigUint64(108,!0),startSector:o.getUint32(116,!0),size:p,parentId:-1}}}var xd=128;function Bd(t,e,r,n){const o=Math.floor(t.length/yt),i=[];for(let m=0;m<o;m++)i.push(Ed(t,m,e,n));const s=i.filter(m=>m.type===Ie);if(s.length!==1||!s[0].nameValid)throw new N("Invalid root directory entry");const a=s[0];a.entry.path=[];const u=new Set([a.id]),c=m=>{if(r)throw new N(m);n.push({code:"directory-link",message:m})},d=[],f=(m,b,E)=>{if(m===-1)return;const C=i[m];if(!C||C.type===lo||C.type===Ie){c(`Directory entry ${E} links to invalid entry ${m}`);return}if(u.has(m)){c(`Cyclic directory tree at entry ${m}`);return}u.add(m),d.push({id:m,parent:b})};for(f(a.entry.childId,a,a.id);d.length;){const{id:m,parent:b}=d.pop(),E=i[m];if(!E.nameValid)throw new N("Invalid directory entry name");if(b.entry.path.length>=xd)throw new N("Directory tree is nested too deeply");E.entry.parentId=b.id,E.entry.path=[...b.entry.path,E.entry.name],f(E.entry.leftSiblingId,b,m),f(E.entry.rightSiblingId,b,m),E.type===or&&f(E.entry.childId,E,m)}const p=[];for(const m of i)if(m.type!==lo){if(!u.has(m.id)){if(!m.nameValid){if(r)throw new N("Invalid directory entry name");n.push({code:"invalid-unreachable-entry",message:`Skipped undecodable stale directory entry ${m.id}`});continue}if(r)throw new N(`Directory entry ${m.id} is not reachable from the root`);n.push({code:"unreachable-entry",message:`Directory entry ${m.id} (${m.entry.name}) is not reachable from the root`})}p.push(m.entry)}return p}function mn(t,e){return t.length===e.length&&t.toUpperCase()===e.toUpperCase()}function ti(t){return t.replace(/^[\u0001-\u0006]/,"")}function wd(t,e){const r=typeof t=="string"?t.split("/").filter(n=>n!==""):[...t];return r.length&&mn(r[0],e)&&typeof t=="string"&&r.shift(),r}function yd(t,e,r){const n=t.filter(a=>a.parentId===e&&a.path!==void 0),o=a=>a.length===1?a[0]:void 0,i=n.filter(a=>a.name===r);if(i.length)return o(i);const s=n.filter(a=>mn(a.name,r));return s.length?o(s):o(n.filter(a=>mn(ti(a.name),ti(r))))}function ri(t,e){const r=t.find(o=>o.type===Ie);if(!r)return;let n=r;for(const o of wd(e,r.name))if(n.type!==Ie&&n.type!==or||(n=yd(t,n.id,o),!n))return;return n}function kd(t,e,r){const n=t.find(i=>i.type===Ie);if(n&&n.name===e)return n;const o=t.filter(i=>i.parentId===(n==null?void 0:n.id)&&r(i));return o.find(i=>i.name===e)??o.find(i=>mn(i.name,e))??t.find(i=>i.name===e&&r(i))}function Ad(t,e={}){const r=e.strict===!0,n=t instanceof Uint8Array?t:new Uint8Array(t),o=new DataView(n.buffer,n.byteOffset,n.byteLength),i=[];if(n.length<512)throw new N("Truncated OLE2 compound file header");for(let y=0;y<co.length;y++)if(n[y]!==co[y])throw new N("Not a valid OLE2 compound file");const s=o.getUint16(26,!0),a=o.getUint16(28,!0);if(a!==65534){if(r)throw new N("Invalid byte order mark");i.push({code:"byte-order",message:`Ignored byte order mark 0x${a.toString(16)}`})}const u=o.getUint16(30,!0),c=o.getUint16(32,!0);if(s!==3&&s!==4||u!==(s===3?9:12)||c!==6)throw new N("Unsupported OLE2 version or sector size");const d=1<<u,f=1<<c;if(n.length<d)throw new N("Truncated OLE2 sector");if(n.length%d!==0){if(r)throw new N("Truncated OLE2 sector");i.push({code:"unaligned-length",message:`File length ${n.length} is not a multiple of ${d}`})}const p=Math.ceil(n.length/d)-1,m=o.getUint32(44,!0),b=o.getUint32(48,!0),E=o.getUint32(56,!0),C=o.getUint32(60,!0),x=o.getUint32(64,!0),D=o.getUint32(68,!0),$=o.getUint32(72,!0);if(m>p||x>p||$>p)throw new N("Allocation table count exceeds file size");function M(y){return(y+1)*d}function q(y){const T=M(y);if(T+d>n.length)throw new N(`Sector ${y} at offset ${T} exceeds file size ${n.length}`);return n.subarray(T,T+d)}function V(y,T,j,U){const W=M(y);if(y>=p||W+U>n.length)throw new N(`Sector ${y} at offset ${W} exceeds file size ${n.length}`);T.set(n.subarray(W,W+U),j)}const _=[];for(let y=0;y<109&&_.length<m;y++){const T=o.getUint32(76+y*4,!0);T<=He&&_.push(T)}let le=D;const ae=new Set;for(let y=0;y<$&&le<=He;y++){if(ae.has(le))throw new N("Circular DIFAT chain");ae.add(le);const T=q(le),j=new DataView(T.buffer,T.byteOffset,T.byteLength),U=(d-4)/4;for(let W=0;W<U&&_.length<m;W++){const ue=j.getUint32(W*4,!0);ue<=He&&_.push(ue)}le=j.getUint32(d-4,!0)}if(ae.size!==$||_.length!==m||new Set(_).size!==_.length||_.some(y=>ae.has(y)))throw new N("Invalid DIFAT allocation table");const Y=[];for(const y of _){const T=q(y),j=new DataView(T.buffer,T.byteOffset,T.byteLength);for(let U=0;U<d/4&&Y.length<p;U++)Y.push(j.getUint32(U*4,!0))}function jt(y,T,j,U){const W=[],ue=new Set;let J=T;for(;J<=He;){if(!r&&U!==void 0&&W.length>=U)return W;if(ue.has(J))throw new N(`Circular reference in ${j} chain at sector ${J}`);if(ue.add(J),W.push(J),y[J]===void 0)throw new N(`Missing ${j} chain entry`);J=y[J]}if(J!==ve){if(r||U===void 0||W.length<U)throw new N(`Invalid ${j} chain terminator`);i.push({code:"chain-terminator",message:`Accepted ${j} chain ending in 0x${J.toString(16)}`})}return W}function w(y,T){if(y>He)return new Uint8Array(0);const j=jt(Y,y,T==="directory"?"FAT":T),U=new Uint8Array(j.length*d);return j.forEach((W,ue)=>U.set(q(W),ue*d)),U}function O(y,T){if(T===0)return new Uint8Array(0);if(T>p*d)throw new N("Stream size exceeds file size");const j=Math.ceil(T/d),U=jt(Y,y,"FAT",j);if(U.length<j)throw new N("Truncated stream sector chain");const W=new Uint8Array(T);for(let ue=0;ue<j;ue++)V(U[ue],W,ue*d,Math.min(d,T-ue*d));return W}if(b>He)throw new N("Missing directory chain");const _e=w(b,"directory");if(r&&s===4&&o.getUint32(40,!0)!==_e.length/d)throw new N("Unexpected directory sector count");const ke=Bd(_e,s,r,i);for(const y of ke)if(s===4&&(!Number.isSafeInteger(y.size)||y.size>p*d))throw new N("Stream size exceeds supported file bounds");const kn=ke.find(y=>y.type===Ie);let ot;kn.startSector<=He&&(ot=O(kn.startSector,kn.size));const Po=[];if(C>He&&x>0){if(r)throw new N("Unexpected mini FAT chain length");i.push({code:"mini-fat-count",message:`Header lists ${x} mini FAT sectors but no chain`})}if(C<=He&&(x>0||!r)){const y=w(C,"mini FAT");if(y.length!==x*d){if(r)throw new N("Unexpected mini FAT chain length");i.push({code:"mini-fat-count",message:`Header lists ${x} mini FAT sectors; chain has ${y.length/d}`})}const T=new DataView(y.buffer,y.byteOffset,y.byteLength),j=Math.floor(((ot==null?void 0:ot.length)??0)/f);for(let U=0;U<y.length/4&&U<j;U++)Po.push(T.getUint32(U*4,!0))}function cu(y,T){if(T===0)return new Uint8Array(0);if(!ot)throw new N("Mini stream container not found");const j=Math.ceil(T/f),U=ot.length/f;let W;try{W=jt(Po,y,"mini FAT",j)}catch(J){throw J instanceof N&&/Missing mini FAT/.test(J.message)?new N("Mini stream sector exceeds allocation bounds"):J}const ue=new Uint8Array(T);for(let J=0;J<W.length&&J<j;J++){const Vr=W[J];if(Vr>=U||(Vr+1)*f>ot.length)throw new N("Mini stream sector exceeds allocation bounds");const lu=Math.min(f,T-J*f);ue.set(ot.subarray(Vr*f,Vr*f+lu),J*f)}if(W.length<j)throw new N("Truncated mini stream sector chain");return ue}function An(y){return y.size<E&&y.type!==Ie?cu(y.startSector,y.size):O(y.startSector,y.size)}const No=y=>y.type===je||y.type===Ie;return{entries:ke,warnings:i,getStream(y){const T=kd(ke,y,No);return T?An(T):void 0},getStreamByPath(y){const T=ri(ke,y);return T&&T.type===je?An(T):void 0},getStreamById(y){const T=ke.find(j=>j.id===y);return T&&No(T)?An(T):void 0},findEntry(y){return ri(ke,y)}}}var xr=t=>t.map(e=>e.toUpperCase()).join("/"),So=t=>t&&t.some(e=>e!==0)?new Uint8Array(t):void 0;function gn(t,e,r,n){const o={path:t};e&&(o.data=e);const i=So(r);return i&&(o.clsid=i),n&&(o.stateBits=n),o}function Mo(t,e){try{return e()}catch(r){throw r instanceof F?r:new F("malformed-storage",`${t}: ${r instanceof Error?r.message:String(r)}`)}}function Dd(t,e,r){return Mo("Not a readable compound file",()=>{const n=Ad(t),o=n.findEntry(e);if(!o||o.type!==or&&o.type!==Ie)throw new F("missing-stream",`No storage ${e.join("/")||"(root)"} in the compound file`);const i=o.path??[],s=xr(i),{limits:a}=r,u=[];for(const f of n.entries)if(!(!f.path||f.path.length<=i.length||xr(f.path.slice(0,i.length))!==s)&&!(f.type!==or&&f.type!==je)){if(u.length>=a.maxEntries)throw new F("limit-exceeded","VBA storage exceeds maxEntries");if(f.path.length-i.length>a.maxDepth)throw new F("limit-exceeded","VBA storage exceeds maxDepth");u.push(f)}const c=u.map(f=>{const p=f.path.slice(i.length);if(f.type!==je)return gn(p,void 0,f.clsid,f.stateBits);r.charge(f.size,p.join("/"));const m=n.getStreamById(f.id);if(!m)throw new F("malformed-storage",`Stream ${p.join("/")} cannot be read`);return gn(p,m,f.clsid,f.stateBits)}),d=So(o.clsid);return{entries:c,...d?{rootClsid:d}:{},...i.length?{}:{original:new Uint8Array(t)}}})}function Fd(t,e){return Mo("Unreadable project storage",()=>{const{limits:r}=e,n=[],o=(s,a)=>{if(a.length>=r.maxDepth)throw new F("limit-exceeded","VBA storage exceeds maxDepth");for(const u of s.children){if(n.length>=r.maxEntries)throw new F("limit-exceeded","VBA storage exceeds maxEntries");const c=[...a,u.name],d=u.entry;u.kind==="storage"&&d.type===or?(n.push(gn(c,void 0,d.clsid,d.stateBits)),o(u,c)):u.kind==="stream"&&d.type===je&&(e.charge(d.size,c.join("/")),n.push(gn(c,u.bytes,d.clsid,d.stateBits)))}};o(t,[]);const i=So(t.entry.clsid);return{entries:n,...i?{rootClsid:i}:{}}})}function Sd(t){const e=new Map;for(const r of t)r.data&&!e.has(xr(r.path))&&e.set(xr(r.path),r.data);return r=>e.get(xr(r))}var yn=new WeakMap;function kr(t){const e=ArrayBuffer.isView(t)?Nt(t):void 0;if(e)return new Uint8Array(e);if(Array.isArray(t))return t.map(kr);if(t&&typeof t=="object"){const r={};for(const[n,o]of Object.entries(t))r[n]=kr(o);return r}return t}function fo(t,e){if(t===e)return!0;if(ArrayBuffer.isView(t)||ArrayBuffer.isView(e)){const o=Nt(t),i=Nt(e);return o!==void 0&&i!==void 0&&o.length===i.length&&o.every((s,a)=>s===i[a])}if(Array.isArray(t)||Array.isArray(e))return Array.isArray(t)&&Array.isArray(e)&&t.length===e.length&&t.every((o,i)=>fo(o,e[i]));if(!t||!e||typeof t!="object"||typeof e!="object")return!1;const r=Object.keys(t).filter(o=>t[o]!==void 0),n=Object.keys(e).filter(o=>e[o]!==void 0);return r.length===n.length&&r.every(o=>fo(t[o],e[o]))}function Md(t,e,r){yn.set(t,{snapshot:kr(t),entries:kr(e),...r?{original:r}:{}})}function Ta(t){const e=yn.get(t);return e!==void 0&&fo(e.snapshot,t)}function Td(t){const e=yn.get(t);return e!=null&&e.original&&Ta(t)?new Uint8Array(e.original):void 0}function $d(t){const e=yn.get(t);return e&&Ta(t)?kr(e.entries):void 0}function Id(t,e){const r=t.originalSource;return r&&r.codePage===e&&r.text===t.source?Nt(r.bytes):void 0}var Pd=/^__SRP_\d+$/i;function Nd(t,e={}){const r=new _l(Ul(e.limits)),n=Nt(t);let o;if(n)o=Dd(n,e.storagePath??[],r);else if(t&&typeof t=="object"&&"children"in t&&"entry"in t)o=Fd(t,r);else throw new F("invalid-model","readVbaProject expects a Uint8Array, an ArrayBuffer or a CfbStorage");return Mo("Unreadable VBA project",()=>Ld(o,r))}function Ld(t,e){const{limits:r}=e,n=[],o=Sd(t.entries),i=(C,x)=>{const D=zl(C,{maxBytes:Math.min(r.maxStreamBytes,e.remaining)});return e.charge(D.length,x),D},s=ad(i(o(["VBA","dir"])??In("VBA/dir"),"VBA/dir"),r);n.push(...s.diagnostics);const{codePage:a}=s.info;Ql(a)||n.push(`Code page ${a} is not available; text decoded as Windows-1252`);const u=fd(o(["PROJECT"])??In("PROJECT"),a,r),c=o(["PROJECTwm"]);if(c)try{gd(c,a,r)}catch(C){if(!(C instanceof F))throw C;n.push(`PROJECTwm ignored: ${C.message}`)}const d=new Map(u.items.map(C=>[C.name.toLowerCase(),C])),f=s.modules.map(C=>{const x=o(["VBA",C.streamName])??In(`VBA/${C.streamName}`);if(C.textOffset>x.length)throw new F("malformed-dir",`MODULEOFFSET of ${C.name} is past the end of its stream`);let D=i(x.subarray(C.textOffset),`VBA/${C.streamName}`),$=D.length;for(;$>0&&D[$-1]===0;)$--;$<D.length&&(D=D.slice(0,$));const M=d.get(C.name.toLowerCase());let q=C.typeId===33?"procedural":(M==null?void 0:M.kind)??"class";C.typeId===33&&M&&M.kind!=="procedural"&&n.push(`Module ${C.name} is procedural in dir but ${M.kind} in PROJECT`),C.typeId===34&&(M==null?void 0:M.kind)==="procedural"&&(n.push(`Module ${C.name} is not procedural in dir but Module= in PROJECT`),q="class"),M||n.push(`Module ${C.name} is not listed in PROJECT`);const V=cr(D,a);return{name:C.name,streamName:C.streamName,kind:q,docString:C.docString,helpContext:C.helpContext,readOnly:C.readOnly,private:C.private,source:V,...q==="document"&&(M==null?void 0:M.documentTypeLibVersion)!==void 0?{documentTypeLibVersion:M.documentTypeLibVersion}:{},originalSource:{codePage:a,text:V,bytes:D}}}),p=new Set(s.modules.map(C=>`VBA/${C.streamName}`.toUpperCase())),m=C=>{const x=C.join("/").toUpperCase();return x==="PROJECT"||x==="PROJECTWM"||x==="VBA/DIR"||x==="VBA/_VBA_PROJECT"||p.has(x)?!0:C.length===2&&C[0].toUpperCase()==="VBA"&&Pd.test(C[1])},b=o(["VBA","_VBA_PROJECT"]);b&&(b.length<7||(b[0]|b[1]<<8)!==25036)&&n.push("_VBA_PROJECT does not start with the 0x61CC signature"),u.name!==void 0&&u.name!==s.info.name&&n.push("PROJECT Name differs from the dir PROJECTNAME; dir wins"),(!u.cmg||!u.dpb||!u.gc)&&n.push("PROJECT stream lacks CMG, DPB or GC");const E={info:s.info,references:s.references,modules:f,projectId:u.id,packages:u.packages,...u.exeName32===void 0?{}:{exeName32:u.exeName32},...u.versionCompatible32===void 0?{}:{versionCompatible32:u.versionCompatible32},extraProperties:u.extraProperties,protection:Fa(u.cmg??"",u.dpb??"",u.gc??""),hostExtenders:u.hostExtenders,workspace:u.workspace,extraSections:u.extraSections,...t.rootClsid?{rootClsid:t.rootClsid}:{},preserved:Od(t,m),report:{hasVbaProjectStream:b!==void 0,...b&&b.length>=4?{vbaProjectVersion:b[2]|b[3]<<8}:{},diagnostics:n}};return Md(E,t.entries,t.original),E}function Od(t,e){const r=t.entries.filter(o=>!(o.data&&e(o.path))),n=new Set;for(const o of t.entries)for(let i=1;i<o.path.length;i++)n.add(o.path.slice(0,i).join("/").toUpperCase());return r.filter(o=>o.data||o.clsid||o.stateBits||!n.has(o.path.join("/").toUpperCase()))}function In(t){throw new F("missing-stream",`VBA project has no ${t} stream`)}var Tt,ts,Rd=(ts=class{constructor(){B(this,Tt,[])}u16(t){return l(this,Tt).push(t&255,t>>8&255),this}u32(t){const e=t>>>0;return l(this,Tt).push(e&255,e>>8&255,e>>16&255,e>>>24),this}bytes(t){for(const e of t)l(this,Tt).push(e);return this}sized(t){return this.u32(t.length).bytes(t)}record(t,e){return this.u16(t).sized(e)}u32Record(t,e){return this.u16(t).u32(4).u32(e)}reserved(t){return this.u16(t).u32(0)}finish(){return Uint8Array.from(l(this,Tt))}},Tt=new WeakMap,ts),Wt=t=>{const e=new Uint8Array(t.length*2);for(let r=0;r<t.length;r++){const n=t.charCodeAt(r);e[r*2]=n&255,e[r*2+1]=n>>8}return e};function Vd(t){const e=/^\{?([0-9A-Fa-f]{8})-([0-9A-Fa-f]{4})-([0-9A-Fa-f]{4})-([0-9A-Fa-f]{4})-([0-9A-Fa-f]{12})\}?$/.exec(t);if(!e)throw new F("invalid-model",`Invalid GUID ${JSON.stringify(t)}`);const r=n=>n.match(/../g).map(o=>Number.parseInt(o,16));return Uint8Array.from([...r(e[1]).reverse(),...r(e[2]).reverse(),...r(e[3]).reverse(),...r(e[4]),...r(e[5])])}var ge=(t,e,r)=>{if(!Number.isInteger(t)||t<0||t>e)throw new F("invalid-model",`${r} must be an integer from 0 to ${e}`);return t};function jd(t,e,r){const n=ge(t.codePage,65535,"codePage"),o=c=>Lt(c,n),i=c=>Lt(c,n,!0),s=new Rd;s.u32Record(1,ge(t.sysKind,4294967295,"sysKind")),t.compatVersion!==void 0&&s.u32Record(74,ge(t.compatVersion,4294967295,"compatVersion")),s.u32Record(2,ge(t.lcid,4294967295,"lcid")),s.u32Record(20,ge(t.lcidInvoke,4294967295,"lcidInvoke")),s.u16(3).u32(2).u16(n);const a=o(t.name);if(a.length<1||a.length>128)throw new F("invalid-model","Project name must be 1 to 128 bytes");s.record(4,a),s.record(5,i(t.docString)).record(64,Wt(t.docString));const u=o(t.helpFile);s.record(6,u).record(61,u),s.u32Record(7,ge(t.helpContext,4294967295,"helpContext")),s.u32Record(8,ge(t.libFlags,4294967295,"libFlags")),s.u16(9).u32(4).u32(ge(t.versionMajor,4294967295,"versionMajor")).u16(ge(t.versionMinor,65535,"versionMinor")),s.record(12,i(t.constants)).record(60,Wt(t.constants));for(const c of e)Ud(s,c,o,i);s.u16(15).u32(2).u16(ge(r.length,65535,"module count")),s.u16(19).u32(2).u16(65535);for(const c of r)s.record(25,i(c.name)).record(71,Wt(c.name)),s.record(26,o(c.streamName)).record(50,Wt(c.streamName)),s.record(28,i(c.docString)).record(72,Wt(c.docString)),s.u32Record(49,0),s.u32Record(30,ge(c.helpContext,4294967295,"module helpContext")),s.u16(44).u32(2).u16(65535),s.reserved(c.kind==="procedural"?33:34),c.readOnly&&s.reserved(37),c.private&&s.reserved(40),s.reserved(43);return s.reserved(16),s.finish()}function Ud(t,e,r,n){const o=i=>t.record(22,n(i)).record(62,Wt(i));switch(e.name!==void 0&&o(e.name),e.kind){case"registered":{const i=r(e.libid);t.u16(13).u32(4+i.length+6).sized(i).u32(0).u16(0);return}case"project":{const i=r(e.libidAbsolute),s=r(e.libidRelative);t.u16(14).u32(4+i.length+4+s.length+6).sized(i).sized(s),t.u32(ge(e.majorVersion,4294967295,"majorVersion")).u16(ge(e.minorVersion,65535,"minorVersion"));return}case"original":t.record(51,r(e.libidOriginal));return;case"control":{e.libidOriginal!==void 0&&t.record(51,r(e.libidOriginal));const i=r(e.libidTwiddled);t.u16(47).u32(4+i.length+6).sized(i).u32(0).u16(0),e.extendedName!==void 0&&o(e.extendedName);const s=r(e.libidExtended);t.u16(48).u32(4+s.length+6+16+4).sized(s).u32(0).u16(0),t.bytes(Vd(e.originalTypeLib)).u32(ge(e.cookie,4294967295,"cookie"));return}default:throw new F("invalid-model",`Unknown reference kind ${e.kind}`)}}function _d(t,e){const r=t.toUpperCase(),n=e.toUpperCase();if(r.length!==t.length||n.length!==e.length)throw new Error("CFB stream names with expanding uppercase mappings are unsupported");if(t.length!==e.length)return t.length-e.length;for(let o=0;o<r.length;o++){const i=r.charCodeAt(o)-n.charCodeAt(o);if(i!==0)return i}return 0}function Wd(t){const e=new Uint8Array((t.length+1)*2);for(let r=0;r<t.length;r++)e[r*2]=t.charCodeAt(r)&255,e[r*2+1]=t.charCodeAt(r)>>8&255;return e}function Pn(t,e){for(let r=0;r<e.sectors.length;r++)t[e.sectors[r]]=r<e.sectors.length-1?e.sectors[r+1]:ve}function ni(t,e,r){for(let n=0;n<r;n++){const o=e+n;t[o]=n<r-1?o+1:ve}}function oi(t,e,r,n,o){const i=o/4;for(let s=0;s<n;s++){const a=(r+s+1)*o,u=s*i,c=u+i,d=e.subarray(u,c),f=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);t.set(f,a)}}function zd(t,e,r){e.set(co,0),t.setUint16(24,62,!0),t.setUint16(26,3,!0),t.setUint16(28,65534,!0),t.setUint16(30,9,!0),t.setUint16(32,6,!0),t.setUint32(40,0,!0),t.setUint32(44,r.numFATSectors,!0),t.setUint32(48,r.firstDirSector,!0),t.setUint32(52,0,!0),t.setUint32(56,r.miniStreamCutoff,!0),t.setUint32(60,r.numMiniFATSectors>0?r.firstMiniFATSector:ve,!0),t.setUint32(64,r.numMiniFATSectors,!0);const n=r.numDIFATSectors??0;t.setUint32(68,n>0?r.firstDIFATSector??ve:ve,!0),t.setUint32(72,n,!0);for(let o=0;o<To;o++)o<r.numFATSectors?t.setUint32(76+o*4,r.firstFATSector+o,!0):t.setUint32(76+o*4,Sa,!0)}var To=109;function Hd(t,e){const r=t-To;return r>0?Math.ceil(r/(e/4-1)):0}function qd(t,e){const r=e/4;let n=1;for(;;){const o=Hd(n,e),i=Math.ceil((t+n+o)/r);if(i<=n)return{numFATSectors:n,numDIFATSectors:o};n=i}}function Kd(t,e){const r=e.sectorSize/4-1;for(let n=0;n<e.numDIFATSectors;n++){const o=(e.firstDIFATSector+n+1)*e.sectorSize;for(let s=0;s<r;s++){const a=To+n*r+s;t.setUint32(o+s*4,a<e.numFATSectors?e.firstFATSector+a:Sa,!0)}const i=n<e.numDIFATSectors-1?e.firstDIFATSector+n+1:ve;t.setUint32(o+r*4,i,!0)}}function ii(t,e,r,n){for(let o=0;o<r.sectors.length;o++){const i=(r.sectors[o]+1)*n,s=o*n,a=Math.min(s+n,e.length);t.set(e.subarray(s,a),i)}}var hr=64;function Gd(t){if(t.toUpperCase().length!==t.length)throw new Error("CFB names with expanding uppercase mappings are unsupported");if(!t.length||t.length>31||/[\x00\\/:!]/.test(t))throw new Error(`CFB name "${t}" must be 1-31 UTF-16 code units without NUL, \\, /, :, or !`)}function Yd(t){if(!t.length)return we;let e=0;for(let n=t.length-1;n>=0;n=Math.floor(n/2)-1)e++;const r=(n,o,i)=>{if(n>o)return we;const s=Math.floor((n+o)/2),a=t[s];return a.left=r(n,s-1,i+1),a.right=r(s+1,o,i+1),a.color=i===e?0:1,a.id};return r(0,t.length-1,0)}function Jd(t,e){if(e.rootClsid&&e.rootClsid.length!==16)throw new Error("Root CLSID must contain 16 bytes");const r={name:"Root Entry",type:Ie,clsid:e.rootClsid,stateBits:e.rootStateBits??0,modified:e.rootModified,modifiedFileTime:e.rootModifiedFileTime,children:[],id:0,left:we,right:we,child:we,color:1,start:ve},n=new Map([["",r]]),o=c=>c.map(d=>d.toUpperCase()).join("/"),i=c=>{const d=o(c),f=n.get(d);if(f)return f;const p=i(c.slice(0,-1));if(p.type===je)throw new Error(`"${c.slice(0,-1).join("/")}" is a stream, not a storage`);const m=c.at(-1);Gd(m);const b={name:m,type:or,stateBits:0,children:[],id:-1,left:we,right:we,child:we,color:1,start:0};return p.children.push(b),n.set(d,b),b},s=new Set;for(const c of t){if(!c.path.length)throw new Error("CFB node paths must name at least one entry");const d=o(c.path);if(s.has(d))throw new Error(`Duplicate CFB path "${c.path.join("/")}"`);if(s.add(d),c.clsid&&c.clsid.length!==16)throw new Error("CLSID must contain 16 bytes");const f=i(c.path);if(c.data){if(f.children.length)throw new Error(`"${c.path.join("/")}" is a storage, not a stream`);f.type=je,f.data=c.data}f.clsid=c.clsid,f.stateBits=c.stateBits??0,f.created=c.created,f.modified=c.modified,f.createdFileTime=c.createdFileTime,f.modifiedFileTime=c.modifiedFileTime}const a=[],u=c=>{c.id=a.length,a.push(c),c.children.sort((d,f)=>_d(d.name,f.name));for(const d of c.children)u(d)};u(r);for(const c of a)c.child=Yd(c.children);return a}function Xd(t,e={}){const r=e.majorVersion??3;if(r!==3&&r!==4)throw new Error("Unsupported CFB major version");const n=r===4?4096:512,o=e.miniStreamCutoff??4096,i=Jd(t,e),s=i.filter(w=>w.type===je),a=s.filter(w=>w.data.length<o),u=s.filter(w=>w.data.length>=o);let c=0;const d=new Map,f=w=>Array.from({length:w},()=>c++);for(const w of u)d.set(w,f(Math.ceil(w.data.length/n)));let p=0;const m=new Map;for(const w of a){const O=Math.ceil(w.data.length/hr);m.set(w,Array.from({length:O},()=>p++))}const b=new Uint8Array(p*hr);for(const w of a)m.get(w).forEach((O,_e)=>{b.set(w.data.subarray(_e*hr,(_e+1)*hr),O*hr)});const E=f(Math.ceil(b.length/n)),C=Math.ceil(i.length*yt/n),x=c;c+=C;const D=p?Math.ceil(p*4/n):0,$=D?c:ve;c+=D;const{numFATSectors:M,numDIFATSectors:q}=qd(c,n),V=c;c+=M;const _=c;c+=q;const le=new Int32Array(M*(n/4)).fill(-1);for(const w of d.values())Pn(le,{start:w[0]??ve,sectors:w});Pn(le,{start:E[0]??ve,sectors:E}),ni(le,x,C),D&&ni(le,$,D);for(let w=0;w<M;w++)le[V+w]=Cd;for(let w=0;w<q;w++)le[_+w]=vd;const ae=new Uint8Array((c+1)*n),Y=new DataView(ae.buffer);zd(Y,ae,{numFATSectors:M,firstDirSector:x,miniStreamCutoff:o,firstMiniFATSector:$,numMiniFATSectors:D,firstFATSector:V,firstDIFATSector:_,numDIFATSectors:q}),r===4&&(Y.setUint16(26,4,!0),Y.setUint16(30,12,!0),Y.setUint32(40,C,!0));for(const[w,O]of d)ii(ae,w.data,{start:O[0],sectors:O},n);if(E.length&&ii(ae,b,{start:E[0],sectors:E},n),D){const w=new Int32Array(D*(n/4)).fill(-1);for(const O of m.values())Pn(w,{start:O[0]??ve,sectors:O});oi(ae,w,$,D,n)}const jt=(x+1)*n;for(let w=i.length;w<C*n/yt;w++)for(const O of[68,72,76])Y.setUint32(jt+w*yt+O,we,!0);for(const w of i){const O=jt+w.id*yt;ae.set(Wd(w.name),O),Y.setUint16(O+64,(w.name.length+1)*2,!0),ae[O+66]=w.type,ae[O+67]=w.id===0?1:w.color,Y.setUint32(O+68,w.id===0?we:w.left,!0),Y.setUint32(O+72,w.id===0?we:w.right,!0),Y.setUint32(O+76,w.type===je?we:w.child,!0),w.clsid&&ae.set(w.clsid,O+80),Y.setUint32(O+96,w.stateBits>>>0,!0),w.id!==0&&ei(Y,O+100,w.created,w.createdFileTime),ei(Y,O+108,w.modified,w.modifiedFileTime);let _e=0,ke=0;w.type===Ie?(_e=E[0]??ve,ke=b.length):w.type===je&&(ke=w.data.length,_e=(d.get(w)??m.get(w))[0]??ve),Y.setUint32(O+116,_e,!0),Y.setUint32(O+120,ke,!0),Y.setUint32(O+124,Math.floor(ke/4294967296),!0)}return oi(ae,le,V,M,n),Kd(Y,{firstFATSector:V,numFATSectors:M,firstDIFATSector:_,numDIFATSectors:q,sectorSize:n}),ae}var Zd=Object.freeze([204,97,255,255,0,0,0]),Qd=/^[\p{L}][\p{L}\p{N}_]*$/u,$a=/^(dir|_VBA_PROJECT|__SRP_\d+)$/i;function eh(t){const e=new Set,r=new Set;for(const n of t.modules){if(!Qd.test(n.name)||n.name.length>31)throw new F("invalid-model",`Invalid module name ${JSON.stringify(n.name)}`);if(!n.streamName||n.streamName.length>31||/[\x00-\x1f\\/:!]/.test(n.streamName)||$a.test(n.streamName))throw new F("invalid-model",`Invalid module stream name ${JSON.stringify(n.streamName)}`);const o=n.name.toUpperCase(),i=n.streamName.toUpperCase();if(e.has(o))throw new F("invalid-model",`Duplicate module name ${n.name}`);if(r.has(i))throw new F("invalid-model",`Duplicate module stream ${n.streamName}`);if(e.add(o),r.add(i),!["procedural","document","class","designer"].includes(n.kind))throw new F("invalid-model",`Invalid module kind for ${n.name}`);if(typeof n.source!="string")throw new F("invalid-model",`Module ${n.name} source must be a string`);const s=th.exec(n.source);if(!s||s[1]!==n.name)throw new F("invalid-model",`Module ${n.name} source must start its attributes with Attribute VB_Name = "${n.name}" (use renameVbaModule)`);if(n.kind==="designer"&&!t.preserved.some(c=>c.path[0].toUpperCase()===i))throw new F("invalid-model",`Designer module ${n.name} has no ${n.streamName} storage in preserved`);const a=n.kind==="designer"?t.preserved.find(c=>c.data&&c.path.length===2&&c.path[0].toUpperCase()===i&&c.path[1]==="VBFrame"):void 0,u=a!=null&&a.data?rh.exec(cr(a.data,t.info.codePage)):null;if(u&&u[1].toUpperCase()!==o)throw new F("invalid-model",`Designer ${n.name} has a VBFrame for ${u[1]} (use renameVbaModule)`)}}var th=/^\ufeff?Attribute VB_Name = "([^"]*)"/m,rh=/^Begin \{[^}]*\}[ \t]+([^\s]+)/m,nh=t=>t.replace(/\r\n|\r|\n/g,`\r
`);function oh(t,e){return Id(t,e)??Lt(nh(t.source),e)}function ih(t,e={}){if(e.reuseOriginal!==!1){const s=$d(t);if(s)return s.map(si)}eh(t);const r=t.info.codePage,n=[{path:["PROJECT"],data:md(t)},{path:["PROJECTwm"],data:bd(t)},{path:["VBA","_VBA_PROJECT"],data:Uint8Array.from(Zd)},{path:["VBA","dir"],data:Go(jd(t.info,t.references,t.modules))},...t.modules.map(s=>({path:["VBA",s.streamName],data:Go(oh(s,r))}))],o=new Set(n.map(s=>s.path.join("/").toUpperCase())),i=[];for(const s of t.preserved){const a=s.path.join("/").toUpperCase();o.has(a)||s.data&&s.path.length===2&&s.path[0].toUpperCase()==="VBA"&&$a.test(s.path[1])||(o.add(a),i.push(si(s)))}return[...i,...n]}function si(t){const e={path:[...t.path]};return t.data&&(e.data=t.data),t.clsid&&(e.clsid=t.clsid),t.stateBits!==void 0&&(e.stateBits=t.stateBits),e}function sh(t,e={}){if(e.reuseOriginal!==!1){const n=Td(t);if(n)return n}const r=ih(t,{reuseOriginal:!1});try{return Xd(r,{...t.rootClsid?{rootClsid:t.rootClsid}:{},...e.majorVersion?{majorVersion:e.majorVersion}:{}})}catch(n){throw new F("invalid-model",`Cannot build the project storage: ${n instanceof Error?n.message:String(n)}`)}}var xt=Object.freeze({excelWorkbook:"0{00020819-0000-0000-C000-000000000046}",excelWorksheet:"0{00020820-0000-0000-C000-000000000046}",excelChart:"0{00020821-0000-0000-C000-000000000046}",wordDocument:"1Normal.ThisDocument",classModule:"0{FCFB3D2A-A0FA-1068-A738-08002B3371B5}"}),ai={kind:"registered",name:"stdole",libid:"*\\G{00020430-0000-0000-C000-000000000046}#2.0#0#C:\\Windows\\System32\\stdole2.tlb#OLE Automation"},ui={kind:"registered",name:"Office",libid:"*\\G{2DF8D04C-5BFA-101B-BDE5-00AA0044DE52}#2.0#0#C:\\Program Files\\Common Files\\Microsoft Shared\\OFFICE16\\MSO.DLL#Microsoft Office 16.0 Object Library"},ah={kind:"project",name:"Normal",libidAbsolute:"*\\CNormal",libidRelative:"*\\CNormal",majorVersion:0,minorVersion:0};function uh(t,e,r){const n=(s,a)=>`Attribute ${s} = ${a}\r
`;let o=n("VB_Name",`"${e}"`);if(t==="procedural")return o;const i=t==="document";return o+=n("VB_Base",`"${r??xt.classModule}"`),o+=n("VB_GlobalNameSpace","False")+n("VB_Creatable","False"),o+=n("VB_PredeclaredId",i||t==="designer"?"True":"False"),o+=n("VB_Exposed",i?"True":"False"),o+=n("VB_TemplateDerived",i&&(r!=null&&r.startsWith("1"))?"True":"False"),o+=n("VB_Customizable",i?"True":"False"),o}function Ia({kind:t,name:e,code:r="",base:n}){if(!["procedural","document","class"].includes(t))throw new F("invalid-model",`Cannot create a ${String(t)} module`);if(!/^[\p{L}][\p{L}\p{N}_]*$/u.test(e)||e.length>31)throw new F("invalid-model",`Invalid module name ${JSON.stringify(e)}`);const o=r.replace(/\r\n|\r|\n/g,`\r
`);return{name:e,streamName:e,kind:t,docString:"",helpContext:0,readOnly:!1,private:t!=="procedural"&&t!=="document",source:uh(t,e,n)+(o&&!o.endsWith(`\r
`)?`${o}\r
`:o),...t==="document"?{documentTypeLibVersion:"&H00000000"}:{}}}function ch(t){const{host:e}=t,r=t.documentModules;return r?r.map((n,o)=>{if(typeof n!="string")return n;if(e==="excel")return{name:n,base:o===0?xt.excelWorkbook:xt.excelWorksheet};if(e==="word")return{name:n,base:xt.wordDocument};throw new F("invalid-model",`Document module ${n} needs an explicit base for ${e}`)}):e==="excel"?[{name:"ThisWorkbook",base:xt.excelWorkbook},{name:"Sheet1",base:xt.excelWorksheet}]:e==="word"?[{name:"ThisDocument",base:xt.wordDocument}]:[]}function lh(t){const{host:e}=t;if(!["excel","word","powerpoint","visio"].includes(e))throw new F("invalid-model",`Unknown VBA host ${String(e)}`);const r=t.projectId??"{00000000-0000-0000-0000-000000000000}";if(!/^\{[0-9A-Fa-f]{8}(-[0-9A-Fa-f]{4}){3}-[0-9A-Fa-f]{12}\}$/.test(r))throw new F("invalid-model","projectId must be a braced GUID");const n=t.lcid??1033,o=t.references??(e==="word"?[ai,ah,ui]:[ai,ui]);return{info:{sysKind:t.sysKind??3,...e==="excel"||e==="powerpoint"?{compatVersion:6}:{},lcid:n,lcidInvoke:n,codePage:t.codePage??1252,name:t.name??(e==="word"?"Project":"VBAProject"),docString:"",helpFile:"",helpContext:0,libFlags:0,versionMajor:1,versionMinor:0,constants:""},references:o.map(i=>({...i})),modules:ch(t).map(i=>Ia({kind:"document",name:i.name,base:i.base})),projectId:r,packages:[],versionCompatible32:"393222000",extraProperties:[],protection:od(r),hostExtenders:["&H00000001={3832D640-CF90-11CF-8E43-00A0C911005A};VBE;&H00000000"],workspace:[],extraSections:[],preserved:[]}}var dh=/^[\p{L}][\p{L}\p{N}_]*$/u,ci=/^(\ufeff?Attribute VB_Name = ")[^"]*(")/m,hh=/^(Begin \{[^}]*\}[ \t]+)([^\s]+)/m,Ce=(t,e)=>t.toUpperCase()===e.toUpperCase(),Pa=t=>t.slice(0,Math.max(0,t.indexOf("="))).trim();function Na(t,e){const r=t.modules.find(n=>Ce(n.name,e));if(!r)throw new F("invalid-model",`No module named ${JSON.stringify(e)}`);return r}function fh(t,e,r){const n=Na(t,e);if(!dh.test(r)||r.length>31)throw new F("invalid-model",`Invalid module name ${JSON.stringify(r)}`);if(t.modules.some(a=>a!==n&&(Ce(a.name,r)||Ce(a.streamName,r))))throw new F("invalid-model",`A module named ${r} already exists`);const o=n.name,i=n.streamName,s=Ce(i,o)?r:i;if(n.kind==="designer"&&!Ce(i,s)&&t.preserved.some(a=>Ce(a.path[0],s)))throw new F("invalid-model",`A storage named ${s} already exists`);if(n.name=r,n.streamName=s,n.source=ci.test(n.source)?n.source.replace(ci,`$1${r}$2`):`Attribute VB_Name = "${r}"\r
${n.source}`,n.kind==="designer"&&!Ce(i,s))for(const a of t.preserved)Ce(a.path[0],i)&&(a.path=[s,...a.path.slice(1)]);return n.kind==="designer"&&ph(t,n.streamName,o,r),t.workspace=t.workspace.map(a=>Ce(Pa(a),o)?`${r}${a.slice(a.indexOf("="))}`:a),n}function ph(t,e,r,n){const o=t.preserved.find(a=>a.data&&a.path.length===2&&Ce(a.path[0],e)&&Ce(a.path[1],"VBFrame"));if(!(o!=null&&o.data))return;const i=cr(o.data,t.info.codePage),s=i.replace(hh,(a,u,c)=>Ce(c,r)?`${u}${n}`:a);s!==i&&(o.data=Lt(s,t.info.codePage))}function mh(t,e){const r=Na(t,e);return t.modules=t.modules.filter(n=>n!==r),r.kind==="designer"&&(t.preserved=t.preserved.filter(n=>!Ce(n.path[0],r.streamName)),t.modules.some(n=>n.kind==="designer")||(t.packages=[])),t.workspace=t.workspace.filter(n=>!Ce(Pa(n),r.name)),r}var po;function gh(t){po=t}function La(t){if(!po)throw new Error("Import VbaProjectModel from ooxml-core/vba before reading a project.");return po(t)}var li={procedural:"standard",class:"class",document:"document",designer:"form"},bh={excel:"Excel",word:"Word",powerpoint:"PowerPoint",visio:"Visio"};function Ch(t){const e=t.name??"";switch(t.kind){case"registered":return{name:e,kind:"registered",libid:t.libid};case"project":return{name:e,kind:"project",libid:t.libidAbsolute};case"control":return{name:e,kind:"control",libid:t.libidTwiddled};default:return{name:e,kind:"original",libid:t.libidOriginal}}}function vh(t,e,r){const n=r==null?void 0:r.toLowerCase();return{project:t.info.name,modules:t.modules.map(o=>o.name).filter(o=>o.toLowerCase()!==n),references:["VBA",bh[e],...t.references.flatMap(o=>o.name?[o.name]:[])]}}function Eh(t,e,r,n){if(r.length>e.maxModuleChars)throw new ee("limit-exceeded",`A module holds at most ${e.maxModuleChars} characters.`);let o=r.length;for(const i of t.modules)i!==n&&(o+=i.source.length);if(o>e.maxTotalChars)throw new ee("limit-exceeded",`A project holds at most ${e.maxTotalChars} characters of code.`);try{Lt(r,t.info.codePage)}catch(i){throw tn(i)}}function tn(t){if(!(t instanceof F))return t;switch(t.code){case"unencodable-text":return new ee("unencodable-text",`${t.message}: the project stores its code in that code page.`);case"limit-exceeded":return new ee("limit-exceeded",t.message);default:return new ee("invalid-argument",t.message)}}var Nn=/Attribute[ \t]+(VB_\w+)[ \t]*=([^\r\n]*)(?:\r\n|\r|\n|$)/iy,xh=t=>t.length>=2&&t.startsWith('"')&&t.endsWith('"')?t.slice(1,-1).replaceAll('""','"'):t;function bn(t){const e=[];let r=0;for(;;){Nn.lastIndex=r;const n=Nn.exec(t);if(!n||n[0].length===0||(e.push({name:n[1],value:xh(n[2].trim())}),r=Nn.lastIndex,r>=t.length))break}return{header:t.slice(0,r),attributes:e,code:t.slice(r)}}function Bh(t){const e=t.replace(/\r\n|\r|\n/g,`\r
`);return e&&!e.endsWith(`\r
`)?`${e}\r
`:e}var wh=/^[ \t]*Attribute[ \t]+VB_Name\b/im,yh=t=>wh.test(t),G,Xe,lt,Re,I,rn,nn,Ke,on,mr,mo,go,bo,sn,Xt,kh=(Xt=class{constructor(e){B(this,I);g(this,"host");g(this,"signature");B(this,G);B(this,Xe);B(this,lt,new Map);B(this,Re);k(this,G,e.project),this.host=e.host,this.signature=e.signature,k(this,Xe,e.limits),k(this,Re,e.created)}get name(){return l(this,G).info.name}get codePage(){return l(this,G).info.codePage}get locked(){return l(this,G).protection.locked}get protection(){const{locked:e,passwordProtected:r,visible:n}=l(this,G).protection;return{locked:e,...r===void 0?{}:{passwordProtected:r},...n===void 0?{}:{visible:n}}}get changed(){return l(this,Re)}get signaturesWillBeRemoved(){return l(this,Re)&&this.signature.signed}references(){return l(this,G).references.map(Ch)}diagnostics(){var e;return(((e=l(this,G).report)==null?void 0:e.diagnostics)??[]).map(r=>({message:r}))}modules(){return this.locked?[]:l(this,G).modules.map(e=>h(this,I,Ke).call(this,e).info)}module(e){if(this.locked)return;const r=h(this,I,rn).call(this,e);return r&&h(this,I,Ke).call(this,r).info}procedures(e){if(this.locked)return[];const r=h(this,I,rn).call(this,e);return r?h(this,I,on).call(this,r):[]}macros(){return l(this,G).modules.flatMap(e=>Pl(e.name,h(this,I,on).call(this,e)))}autoExecProcedures(){return l(this,G).modules.flatMap(e=>h(this,I,on).call(this,e).filter(r=>r.autoExec).map(r=>({module:e.name,procedure:r})))}runnableModules(){return l(this,G).modules.map(e=>({name:e.name,kind:li[e.kind],source:e.source}))}checkModuleName(e,r){return wa(e,h(this,I,mo).call(this,r))}addModule(e,r={}){if(h(this,I,mr).call(this),e!=="standard"&&e!=="class")throw new ee("unsupported-module","Only standard and class modules can be added here; forms and document modules cannot.");if(l(this,G).modules.length>=l(this,Xe).maxModules)throw new ee("limit-exceeded",`A project holds at most ${l(this,Xe).maxModules} modules.`);const n=h(this,I,mo).call(this),o=r.name??Vl(e==="standard"?"Module":"Class",n);h(this,I,go).call(this,o);const i=r.code??"";h(this,I,bo).call(this,i);const s=Ia({kind:e==="standard"?"procedural":"class",name:o,code:i});return h(this,I,sn).call(this,s.source,void 0),l(this,G).modules.push(s),k(this,Re,!0),h(this,I,Ke).call(this,s).info}renameModule(e,r){h(this,I,mr).call(this);const n=h(this,I,nn).call(this,e);if(n.kind==="document")throw new ee("unsupported-module","A document module takes its name from its sheet or document, so it is not renamed here.");if(n.name===r)return h(this,I,Ke).call(this,n).info;h(this,I,go).call(this,r,n.name);try{fh(l(this,G),n.name,r)}catch(o){throw tn(o)}return h(this,I,sn).call(this,n.source,n),l(this,lt).delete(n),k(this,Re,!0),h(this,I,Ke).call(this,n).info}removeModule(e){h(this,I,mr).call(this);const r=h(this,I,nn).call(this,e);if(r.kind==="document")throw new ee("unsupported-module","A document module cannot be removed.");try{mh(l(this,G),r.name)}catch(n){throw tn(n)}l(this,lt).delete(r),k(this,Re,!0)}setModuleCode(e,r){h(this,I,mr).call(this);const n=h(this,I,nn).call(this,e);if(n.readOnly)throw new ee("read-only-module",`The module ${n.name} is read-only.`);h(this,I,bo).call(this,r);const o=bn(n.source).header+Bh(r);return o===n.source?h(this,I,Ke).call(this,n).info:(h(this,I,sn).call(this,o,n),n.source=o,l(this,lt).delete(n),k(this,Re,!0),h(this,I,Ke).call(this,n).info)}toBytes(){try{return sh(l(this,G))}catch(e){throw tn(e)}}},G=new WeakMap,Xe=new WeakMap,lt=new WeakMap,Re=new WeakMap,I=new WeakSet,rn=function(e){const r=e.toLowerCase();return l(this,G).modules.find(n=>n.name.toLowerCase()===r)},nn=function(e){const r=h(this,I,rn).call(this,e);if(!r)throw new ee("unknown-module",`There is no module named ${e}.`);return r},Ke=function(e){const r=l(this,lt).get(e);if(r&&r.source===e.source)return r;const{attributes:n,code:o}=bn(e.source),i={source:e.source,info:{name:e.name,kind:li[e.kind],code:o,attributes:n,readOnly:e.readOnly}};return l(this,lt).set(e,i),i},on=function(e){const r=h(this,I,Ke).call(this,e);return r.procedures??(r.procedures=Il(r.info.code,r.info,this.host)),r.procedures},mr=function(){if(this.locked)throw new ee("locked","The VBA project is locked, so it cannot be changed.")},mo=function(e){return vh(l(this,G),this.host,e)},go=function(e,r){const n=this.checkModuleName(e,r);if(n)throw new ee("invalid-name",Ba(n))},bo=function(e){if(typeof e!="string")throw new ee("invalid-argument","Module code must be text.");if(e.length>l(this,Xe).maxModuleChars)throw new ee("limit-exceeded",`A module holds at most ${l(this,Xe).maxModuleChars} characters.`);if(yh(e))throw new ee("invalid-code","Code cannot set the module name (Attribute VB_Name); rename the module instead.")},sn=function(e,r){Eh(l(this,G),l(this,Xe),e,r)},gh(e=>new Xt(e)),Xt);function Ah(t){const[e,r]=t;return e===255&&r===254||e===60&&r===0?"utf-16le":e===254&&r===255||e===0&&r===60?"utf-16be":"utf-8"}new TextDecoder("utf-8",{fatal:!0}),new TextDecoder("utf-16le",{fatal:!0}),new TextDecoder("utf-16be",{fatal:!0});var Dh={"utf-8":new TextDecoder("utf-8",{fatal:!1}),"utf-16le":new TextDecoder("utf-16le",{fatal:!1}),"utf-16be":new TextDecoder("utf-16be",{fatal:!1})},Fh=new TextDecoder("utf-8",{ignoreBOM:!0}),di=1024;function Sh(t){const e=Ah(t);if(e==="utf-8")return Fh.decode(t);const r=Dh[e].decode(t),n=r.slice(0,di),o=n.replace(/^(\s*<\?xml\b[^>]*?\bencoding\s*=\s*)(["'])utf-16(?:le|be)?\2/iu,"$1$2UTF-8$2");return o===n?r:o+r.slice(di)}function Mh(t){let e=-1;for(let n=0;n<t.length;n++){const o=t.charCodeAt(n);if(o>=65&&o<=90){e=n;break}}if(e<0)return t;let r=t.slice(0,e);for(let n=e;n<t.length;n++){const o=t.charCodeAt(n);r+=o>=65&&o<=90?String.fromCharCode(o+32):t.charAt(n)}return r}var Th=new TextDecoder("utf-8",{fatal:!0});function $h(t){return t.includes("%")?t.replace(/(?:%[89a-f][0-9a-f])+/gi,e=>{const r=e.slice(1).split("%");try{return Th.decode(Uint8Array.from(r,n=>Number.parseInt(n,16)))}catch{return e}}):t}var Ih=t=>t.startsWith("/")?t.slice(1):t;function Ph(t){return Mh($h(Ih(t)))}function Ln(t,e,r){for(let n=t.length-4;n>=0;n--)if(e.getUint32(n,!0)===r)return n;return-1}function it(t,e,r){let n=0;for(let o=e+r-1;o>=e;o--)n=(n<<8)+(t[o]??0);return n}function Nh(t,e){if(t.length<22)return;const r=new DataView(t.buffer,t.byteOffset,t.byteLength),n=Ln(t,r,101010256);if(n<0||n+22>t.length)return;const o=r.getUint16(n+4,!0)===65535||r.getUint16(n+6,!0)===65535||r.getUint16(n+8,!0)===65535||r.getUint16(n+10,!0)===65535||it(t,n+12,4)===4294967295||it(t,n+16,4)===4294967295;let i=it(t,n+12,4),s=it(t,n+16,4),a;if(o){const p=Ln(t,r,117853008);if(p<0||p+20>t.length)return;let m=it(t,p+8,8);if(m<0||m+4>t.length||(r.getUint32(m,!0)!==101075792&&(m=Ln(t,r,101075792)),m<0||m+56>t.length))return;i=it(t,m+40,8),s=it(t,m+48,8),a=s+i+20+12+it(t,m+4,8)}else a=s+i;const u=n-a;if(u<0||s<0)return;let d=(u>0&&r.getUint32(n,!0)!==33639248?u:0)+s,f=0;for(;f<e&&d+46<=t.length&&r.getUint32(d,!0)===33639248;)d+=46+r.getUint16(d+28,!0)+r.getUint16(d+30,!0)+r.getUint16(d+32,!0),f++;return f}function Lh(t,e){const r=new Set;for(const n of t){const o=n.endsWith("/")?n.slice(0,-1):n,i=e?o:Ph(o);if(r.has(i))return n;r.add(i)}}function Oh(t,e,r=!1){return Nh(t,e.length+1)!==e.length?"(repeated entry)":Lh(e,r)}var an={maxInputBytes:100*1024*1024,maxEntries:1e4,maxEntryBytes:100*1024*1024,maxTotalBytes:100*1024*1024},Rh=class extends Error{constructor(e,r){super(e);g(this,"code","ZIP_BOMB");g(this,"limit");g(this,"kind");g(this,"actual");this.name="ZipLimitError",this.limit=r.limit,this.kind=r.kind,this.actual=r.actual}},$o=t=>Math.round(t/1048576);function hi(t){if(t.includes("\0")||t.includes("\\")||/^[A-Za-z]:/u.test(t))return!1;const e=t.startsWith("/")?t.slice(1):t;return e.startsWith("/")?!1:!e.split("/").some(r=>r==="..")}function Oa(t){const e=t._data,r=Number((e==null?void 0:e.uncompressedSize)??0);return Number.isFinite(r)&&r>0?r:0}function Ra(t){const e=t.createError;return{maxEntries:t.maxEntries??an.maxEntries,maxEntryBytes:t.maxEntryBytes??an.maxEntryBytes,maxTotalBytes:t.maxTotalBytes??an.maxTotalBytes,label:t.label??"ZIP",fail:(r,n,o,i)=>e?e(r,{limit:n,kind:o,actual:i}):new Rh(r,{limit:n,kind:o,actual:i})}}var Vh=new TextDecoder("utf-8",{ignoreBOM:!0}),jh=/\.(?:xml|rels)$/iu;function Uh(t,e,r){const n=Oa(t),o=t.internalStream("uint8array");return new Promise((i,s)=>{const a=[];let u=0,c=!1;const d=f=>{c||(c=!0,a.length=0,o.pause(),s(f))};o.on("data",f=>{if(c){o.pause();return}if(u+=f.byteLength,u>n||u>r.maxEntryBytes){d(r.fail(`${r.label} part ${t.name} inflates past its declared size`,r.maxEntryBytes,u>n?"declaredSize":"maxEntryBytes",u));return}if(e+u>r.maxTotalBytes){d(r.fail(`${r.label} package exceeds the ${$o(r.maxTotalBytes)} MiB uncompressed content limit`,r.maxTotalBytes,"maxTotalBytes",e+u));return}a.push(f)}),o.on("error",f=>d(f)),o.on("end",()=>{if(c)return;if(c=!0,a.length===1&&a[0]){i({bytes:a[0],owned:!1});return}const f=new Uint8Array(u);let p=0;for(let m=0;m<a.length;m++){const b=a[m];f.set(b,p),p+=b.byteLength}i({bytes:f,owned:!0})}),o.resume()})}function _h(t){let e="";for(let r=0;r<t.length;r+=32768)e+=String.fromCharCode(...t.subarray(r,r+32768));return btoa(e)}function Wh(t,e={}){const r=Ra(e),n=Object.values(t.files);if(n.length>r.maxEntries)throw r.fail(`${r.label} package exceeds the ${r.maxEntries.toLocaleString("en-US")} part limit`,r.maxEntries,"maxEntries",n.length);let o=0;for(const a of n){const u=a.unsafeOriginalName;if(!hi(a.name)||u!==void 0&&!hi(u))throw r.fail(`${r.label} package has an unsafe part name`,r.maxEntries,"partName");if(a.dir)continue;const c=Oa(a);if(c>r.maxEntryBytes)throw r.fail(`${r.label} part ${a.name} exceeds the uncompressed part size limit`,r.maxEntryBytes,"maxEntryBytes",c);o+=c}if(o>r.maxTotalBytes)throw r.fail(`${r.label} package exceeds the ${$o(r.maxTotalBytes)} MiB uncompressed content limit`,r.maxTotalBytes,"maxTotalBytes",o);const i=new Map;let s=0;for(const a of n){if(a.dir)continue;const u=a.async.bind(a);a.async=async(c,d)=>{const f=i.get(a.name)??0,{bytes:p,owned:m}=await Uh(a,s-f,r);switch(p.byteLength>f&&(s+=p.byteLength-f,i.set(a.name,p.byteLength)),c){case"uint8array":return p;case"string":case"text":return jh.test(a.name)?Sh(p):Vh.decode(p);case"arraybuffer":return m&&p.byteOffset===0&&p.byteLength===p.buffer.byteLength?p.buffer:p.buffer.slice(p.byteOffset,p.byteOffset+p.byteLength);case"base64":return _h(p);default:return u(c,d)}}}return t}async function Va(t,e={}){var a;const r=Ra(e),n=e.maxInputBytes??an.maxInputBytes,o=t instanceof Uint8Array?t:new Uint8Array(t);if(o.byteLength>n)throw r.fail(`${r.label} package exceeds the ${$o(n)} MiB compressed input limit`,n,"maxInputBytes",o.byteLength);let i;try{const{default:u}=await os(async()=>{const{default:c}=await import("./index-CyMnUluz.js").then(d=>d.j);return{default:c}},__vite__mapDeps([0,1]));i=await u.loadAsync(o)}catch(u){throw((a=e.createOpenError)==null?void 0:a.call(e,u))??u}const s=Oh(o,Object.keys(i.files),e.caseSensitiveNames??!1);if(s!==void 0)throw r.fail(`${r.label} package repeats the part name ${s}`,0,"partName");return Wh(i,e)}var zh=Object.freeze({signed:!1,parts:Object.freeze([])}),ja=t=>({status:"unreadable",reason:t instanceof F&&t.code==="limit-exceeded"||t instanceof Error&&"code"in t&&t.code==="ZIP_BOMB"?"limit-exceeded":"malformed",message:t instanceof Error?t.message:"The VBA project could not be read."});function Hh(t,e){const r=yo(e.limits);if(t.byteLength>r.maxProjectBytes)return{status:"unreadable",reason:"limit-exceeded",message:`The VBA project is larger than ${r.maxProjectBytes} bytes.`};let n;try{n=Nd(t,{limits:{maxStreamBytes:r.maxStreamBytes,maxTotalBytes:r.maxTotalBytes,maxModules:r.maxModules,maxReferences:r.maxReferences,maxRecordBytes:r.maxRecordBytes,maxEntries:r.maxEntries}})}catch(i){return ja(i)}let o=0;for(const i of n.modules)if(o+=i.source.length,i.source.length>r.maxModuleChars||o>r.maxTotalChars)return{status:"unreadable",reason:"limit-exceeded",message:"The VBA project holds more code than this application reads."};return{status:"ok",project:La({project:n,host:e.host,limits:r,signature:e.signature??zh,created:!1})}}var qh=t=>t.product;async function Kh(t,e={}){var a,u;const r=yo(e.limits),n=t instanceof Uint8Array?t:new Uint8Array(t);let o,i;try{const c=await Va(n,{...e.zip,maxEntryBytes:Math.min(((a=e.zip)==null?void 0:a.maxEntryBytes)??1/0,r.maxProjectBytes)});if(o=await as(us(c),e.mainPart),!o.hasProject)return{status:"none"};if(!o.trusted||!o.partName)return{status:"untrusted",suspicion:o.suspicion,message:"The file holds VBA code its file type does not declare as runnable; it is never shown nor run."};i=await((u=c.file(o.partName))==null?void 0:u.async("uint8array"))}catch(c){return ja(c)}const s=qh(o);return!i||!s?{status:"none"}:Hh(i,{host:s,limits:r,signature:{signed:o.signed,parts:o.signatureParts}})}function Gh(t,e={}){const r=yo(e.limits),n=e.documentModules??[],o=[];for(const s of n){const a=wa(s,{modules:o});if(a)throw new ee("invalid-name",Ba(a));o.push(s)}if(n.length>r.maxModules)throw new ee("limit-exceeded",`A project holds at most ${r.maxModules} modules.`);const i=lh({host:t,...e.name===void 0?{}:{name:e.name},...e.documentModules?{documentModules:e.documentModules}:{}});return La({project:i,host:t,limits:r,signature:{signed:!1,parts:[]},created:!0})}async function Yh(t,e){var i;const r=await Va(t,e.zip??{}),n=await as(us(r),e.mainPart),o=n.product==="word"?n.dataParts[0]:void 0;return o===void 0||(i=r.file(o))==null?void 0:i.async("string")}async function Jh(t,e,r={}){if(!(e instanceof kh))throw new ee("invalid-argument","Save a project read or created by ooxml-core/vba.");const n=t instanceof Uint8Array?t:new Uint8Array(t);if(!e.changed)return{bytes:n,changed:!1,notices:[]};const o=e.host==="word"&&r.keepWordVbaData!==!1?await Yh(n,r):void 0,{bytes:i,edit:s}=await Cu(n,e.toBytes(),{...r.zip?{zip:r.zip}:{},...r.mainPart?{mainPart:r.mainPart}:{},...o===void 0?{}:{wordVbaData:o}});return{bytes:i,changed:!0,notices:s.notices,...s.extension?{extension:s.extension}:{}}}var Xh={ok:"OK",cancel:"Abbrechen",close:"Schließen",abort:"Abbrechen",retry:"Wiederholen",ignore:"Ignorieren",yes:"Ja",no:"Nein",macrosTitle:"Makro",macroName:"Makroname:",macroList:"Makros",macrosIn:"Makros in:",description:"Beschreibung",run:"Ausführen",stepInto:"Einzelschritt",edit:"Bearbeiten",create:"Erstellen",delete:"Löschen",options:"Optionen...",noMacros:"Hier gibt es keine Makros.",noDescription:"Keine Beschreibung.",stepIntoUnavailable:"Einzelschritt ist nicht verfügbar: Dieser Editor hat keinen Debugger.",macrosDisabled:"Makros sind in diesem Dokument deaktiviert.",createNeedsNewName:"Geben Sie einen neuen Makronamen ein, um ein Makro zu erstellen.",invalidMacroName:"Makronamen beginnen mit einem Buchstaben und enthalten nur Buchstaben, Ziffern und Unterstriche (höchstens 255 Zeichen).",deleteTitle:"Makro löschen",deleteMessage:"Möchten Sie das Makro {name} löschen?",optionsTitle:"Makrooptionen",optionsMacro:"Makroname: {name}",shortcutKey:"Tastenkombination:",shortcutCtrl:"Strg+",shortcutCtrlShift:"Strg+Umschalt+",shortcutHint:"Geben Sie einen Buchstaben ein. Ein Großbuchstabe fügt Umschalt hinzu.",invalidShortcut:"Die Tastenkombination muss ein einzelner Buchstabe sein.",editorTitle:"Visual Basic-Editor",editorTitleProject:"Visual Basic-Editor - {project}",toolbar:"Standard",projectExplorer:"Projekt - {project}",projectTree:"Projekt-Explorer",showExplorer:"Projekt-Explorer",properties:"Eigenschaften - {module}",nameProperty:"(Name)",invalidModuleName:"Modulnamen beginnen mit einem Buchstaben und enthalten nur Buchstaben, Ziffern und Unterstriche (höchstens 31 Zeichen).",duplicateModuleName:"Der Name {name} wird bereits verwendet.",insert:"Einfügen",insertModule:"Modul",insertClassModule:"Klassenmodul",removeModule:"Entfernen von {module}...",removeTitle:"Modul entfernen",removeMessage:"Möchten Sie {module} entfernen? Sein Code wird gelöscht.",removeConfirm:"Entfernen",cannotRemoveDocument:"Ein Dokumentmodul kann nicht entfernt werden.",runSub:"Sub ausführen",runShortcut:"Sub ausführen (F5)",reset:"Zurücksetzen",undo:"Rückgängig",redo:"Wiederholen",find:"Suchen",replace:"Ersetzen",procedure:"Prozedur",declarations:"(Deklarationen)",object:"Objekt",general:"(Allgemein)",codePane:"{module} (Code)",codeHint:"Drücken Sie Esc und dann Tab, um den Code zu verlassen.",position:"Z {line}, Sp {column}",noModule:"Wählen Sie im Projekt-Explorer ein Modul aus, um seinen Code anzuzeigen.",lockedTitle:"Projekt kann nicht angezeigt werden",lockedMessage:"Dieses VBA-Projekt ist gesperrt. Seine Module können nicht angezeigt oder geändert werden.",readOnly:"Schreibgeschützt: Der Code kann nicht geändert werden.",running:"Wird ausgeführt",kindStandard:"Modul",kindClass:"Klassenmodul",kindDocument:"Dokument",kindForm:"UserForm",findWhat:"Suchen nach:",replaceWith:"Ersetzen durch:",findNext:"Weitersuchen",findPrevious:"Vorheriges suchen",replaceAll:"Alle ersetzen",matchCase:"Groß-/Kleinschreibung beachten",wholeWord:"Nur ganzes Wort suchen",closeFind:"Suche schließen",matchCount:"{current} von {total}",noMatches:"Keine Treffer",replacedCount:"{count} ersetzt",immediate:"Direktbereich",clearImmediate:"Direktbereich leeren",errorList:"Fehler",noProblems:"Keine Probleme gefunden.",problemAt:"Zeile {line}, Spalte {column}",severityError:"Fehler",severityWarning:"Warnung",severityInfo:"Information",moreProblems:"{count} weitere Probleme werden nicht aufgeführt.",immediateInput:"Direktanweisung",immediatePlaceholder:"Anweisung oder ? und einen Ausdruck eingeben, dann Eingabetaste drücken",resizeExplorer:"Größe des Projekt-Explorers ändern",resizeBottom:"Größe des unteren Bereichs ändern",hidePanel:"Bereich ausblenden",showPanel:"Bereich einblenden",securityWarning:"SICHERHEITSWARNUNG",securityRisk:"SICHERHEITSRISIKO",trustDisabled:"Makros wurden deaktiviert.",trustSigned:"Makros wurden deaktiviert. Das Projekt ist von {publisher} signiert, der nicht vertrauenswürdig ist.",trustSignedUnknown:"Makros wurden deaktiviert. Das Projekt ist signiert, aber sein Herausgeber ist nicht vertrauenswürdig.",trustSuspicious:"Dieses VBA-Projekt scheint unsicher zu sein, daher können seine Makros nicht aktiviert werden.",trustInternet:"Makros sind blockiert, da diese Datei aus einer nicht vertrauenswürdigen Quelle stammt.",dismissMacroWarning:"Makrowarnung schließen",enableContent:"Inhalt aktivieren",details:"Details",autoExecTitle:"Was automatisch ausgeführt wird",autoExecIntro:"Das Aktivieren des Inhalts führt sofort diese Prozeduren aus:",autoExecNone:"Beim Aktivieren des Inhalts wird nichts automatisch ausgeführt.",sessionNote:"Dieser Host stellt VBA keine Dokumentobjekte bereit.",macrosOff:"Makros sind in dieser App deaktiviert.",enableToRun:"Makros sind deaktiviert. Wählen Sie in der Meldungsleiste „Inhalt aktivieren“, um sie auszuführen.",projectLocked:"Das Projekt ist gesperrt.",projectUntrusted:"Diese Datei enthält VBA-Code, den ihr Dateityp nicht deklariert. Der Code wird daher nie angezeigt oder ausgeführt.",projectUnreadable:"Das VBA-Projekt konnte nicht gelesen werden. Seine Makros können daher weder angezeigt noch ausgeführt werden.",errorTitle:"Microsoft Visual Basic",runtimeError:`Laufzeitfehler '{number}':

{description}`,compileError:`Fehler beim Kompilieren:

{description}`,runStopped:"Das Makro wurde angehalten: {message}",editFailed:"Die Änderung konnte nicht vorgenommen werden: {message}",groupObjectsExcel:"Microsoft Excel Objekte",groupObjectsWord:"Microsoft Word Objekte",groupObjectsPowerPoint:"Microsoft PowerPoint Objekte",groupObjectsVisio:"Visio-Objekte",groupForms:"Formulare",groupModules:"Module",groupClassModules:"Klassenmodule",saveMacrosTitle:"Makros behalten?",saveMacrosMessage:"Diese Datei enthält jetzt ein VBA-Projekt, das ihr aktueller Dateityp nicht aufnehmen kann. Als Datei mit Makros (.{extension}) speichern? Wählen Sie „Nein“, um sie ohne die Makros zu speichern.",noticeSignaturesRemoved:"Das VBA-Projekt wurde geändert, daher wurde seine digitale Signatur entfernt.",noticeMacroEnabled:"Die Datei wurde als Datei mit Makros (.{extension}) gespeichert.",noticeMacrosDropped:"Die Datei wurde ohne ihre Makros gespeichert.",...Ot.de,iconCritical:"Fehler",iconQuestion:"Frage",iconExclamation:"Warnung",iconInformation:"Information",defaultTitle:"Visual Basic"},Zh={ok:"OK",cancel:"Cancel",close:"Close",abort:"Abort",retry:"Retry",ignore:"Ignore",yes:"Yes",no:"No",macrosTitle:"Macro",macroName:"Macro name:",macroList:"Macros",macrosIn:"Macros in:",description:"Description",run:"Run",stepInto:"Step Into",edit:"Edit",create:"Create",delete:"Delete",options:"Options...",noMacros:"There are no macros here.",noDescription:"No description.",stepIntoUnavailable:"Step Into is not available: this editor has no debugger.",macrosDisabled:"Macros are disabled in this document.",createNeedsNewName:"Type a new macro name to create a macro.",invalidMacroName:"Macro names start with a letter and use only letters, numbers and underscores (at most 255 characters).",deleteTitle:"Delete Macro",deleteMessage:"Do you want to delete the macro {name}?",optionsTitle:"Macro Options",optionsMacro:"Macro name: {name}",shortcutKey:"Shortcut key:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"Type one letter. An uppercase letter adds Shift.",invalidShortcut:"The shortcut key must be a single letter.",editorTitle:"Visual Basic Editor",editorTitleProject:"Visual Basic Editor - {project}",toolbar:"Standard",projectExplorer:"Project - {project}",projectTree:"Project Explorer",showExplorer:"Project Explorer",properties:"Properties - {module}",nameProperty:"(Name)",invalidModuleName:"Module names start with a letter and use only letters, numbers and underscores (at most 31 characters).",duplicateModuleName:"The name {name} is already in use.",insert:"Insert",insertModule:"Module",insertClassModule:"Class Module",removeModule:"Remove {module}...",removeTitle:"Remove Module",removeMessage:"Do you want to remove {module}? Its code is deleted.",removeConfirm:"Remove",cannotRemoveDocument:"A document module cannot be removed.",runSub:"Run Sub",runShortcut:"Run Sub (F5)",reset:"Reset",undo:"Undo",redo:"Redo",find:"Find",replace:"Replace",procedure:"Procedure",declarations:"(Declarations)",object:"Object",general:"(General)",codePane:"{module} (Code)",codeHint:"Press Escape and then Tab to move out of the code.",position:"Ln {line}, Col {column}",noModule:"Select a module in the Project Explorer to see its code.",lockedTitle:"Project is unviewable",lockedMessage:"This VBA project is locked. Its modules cannot be viewed or changed.",readOnly:"Read-only: the code cannot be changed.",running:"Running",kindStandard:"Module",kindClass:"Class Module",kindDocument:"Document",kindForm:"UserForm",findWhat:"Find what:",replaceWith:"Replace with:",findNext:"Find Next",findPrevious:"Find Previous",replaceAll:"Replace All",matchCase:"Match Case",wholeWord:"Find Whole Word Only",closeFind:"Close Find",matchCount:"{current} of {total}",noMatches:"No matches",replacedCount:"{count} replaced",immediate:"Immediate",clearImmediate:"Clear Immediate window",errorList:"Errors",noProblems:"No problems found.",problemAt:"Line {line}, column {column}",severityError:"Error",severityWarning:"Warning",severityInfo:"Information",moreProblems:"{count} more problems are not listed.",immediateInput:"Immediate statement",immediatePlaceholder:"Type a statement, or ? and an expression, then press Enter",resizeExplorer:"Resize the Project Explorer",resizeBottom:"Resize the bottom panel",hidePanel:"Hide panel",showPanel:"Show panel",securityWarning:"SECURITY WARNING",securityRisk:"SECURITY RISK",trustDisabled:"Macros have been disabled.",trustSigned:"Macros have been disabled. The project is signed by {publisher}, who is not trusted.",trustSignedUnknown:"Macros have been disabled. The project is signed, but its publisher is not trusted.",trustSuspicious:"This VBA project looks unsafe, so its macros cannot be enabled.",trustInternet:"Macros are blocked because this file came from an untrusted source.",dismissMacroWarning:"Dismiss macro warning",enableContent:"Enable Content",details:"Details",autoExecTitle:"What runs automatically",autoExecIntro:"Enabling content runs these procedures at once:",autoExecNone:"Nothing runs automatically when content is enabled.",sessionNote:"This host does not expose document objects to VBA.",macrosOff:"Macros are turned off in this app.",enableToRun:"Macros are disabled. Select Enable Content on the message bar to run them.",projectLocked:"The project is locked.",projectUntrusted:"This file holds VBA code its file type does not declare, so the code is never shown or run.",projectUnreadable:"The VBA project could not be read, so its macros cannot be shown or run.",errorTitle:"Microsoft Visual Basic",runtimeError:`Run-time error '{number}':

{description}`,compileError:`Compile error:

{description}`,runStopped:"The macro was stopped: {message}",editFailed:"The change could not be made: {message}",groupObjectsExcel:"Microsoft Excel Objects",groupObjectsWord:"Microsoft Word Objects",groupObjectsPowerPoint:"Microsoft PowerPoint Objects",groupObjectsVisio:"Visio Objects",groupForms:"Forms",groupModules:"Modules",groupClassModules:"Class Modules",saveMacrosTitle:"Keep the macros?",saveMacrosMessage:"This file now has a VBA project, which its current file type cannot hold. Save it as a macro-enabled file (.{extension})? Choose No to save it without the macros.",noticeSignaturesRemoved:"The VBA project changed, so its digital signature was removed.",noticeMacroEnabled:"The file was saved as a macro-enabled file (.{extension}).",noticeMacrosDropped:"The file was saved without its macros.",...Ot.en,iconCritical:"Error",iconQuestion:"Question",iconExclamation:"Warning",iconInformation:"Information",defaultTitle:"Visual Basic"},Qh={ok:"Aceptar",cancel:"Cancelar",close:"Cerrar",abort:"Anular",retry:"Reintentar",ignore:"Omitir",yes:"Sí",no:"No",macrosTitle:"Macro",macroName:"Nombre de la macro:",macroList:"Macros",macrosIn:"Macros en:",description:"Descripción",run:"Ejecutar",stepInto:"Paso a paso",edit:"Modificar",create:"Crear",delete:"Eliminar",options:"Opciones...",noMacros:"Aquí no hay macros.",noDescription:"Sin descripción.",stepIntoUnavailable:"Paso a paso no está disponible: este editor no tiene depurador.",macrosDisabled:"Las macros están deshabilitadas en este documento.",createNeedsNewName:"Escriba un nombre de macro nuevo para crear una macro.",invalidMacroName:"Los nombres de macro empiezan por una letra y solo usan letras, números y guiones bajos (255 caracteres como máximo).",deleteTitle:"Eliminar macro",deleteMessage:"¿Desea eliminar la macro {name}?",optionsTitle:"Opciones de la macro",optionsMacro:"Nombre de la macro: {name}",shortcutKey:"Tecla de método abreviado:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Mayús+",shortcutHint:"Escriba una letra. Una mayúscula añade Mayús.",invalidShortcut:"La tecla de método abreviado debe ser una sola letra.",editorTitle:"Editor de Visual Basic",editorTitleProject:"Editor de Visual Basic - {project}",toolbar:"Estándar",projectExplorer:"Proyecto - {project}",projectTree:"Explorador de proyectos",showExplorer:"Explorador de proyectos",properties:"Propiedades - {module}",nameProperty:"(Name)",invalidModuleName:"Los nombres de módulo empiezan por una letra y solo usan letras, números y guiones bajos (31 caracteres como máximo).",duplicateModuleName:"El nombre {name} ya está en uso.",insert:"Insertar",insertModule:"Módulo",insertClassModule:"Módulo de clase",removeModule:"Quitar {module}...",removeTitle:"Quitar módulo",removeMessage:"¿Desea quitar {module}? Su código se eliminará.",removeConfirm:"Quitar",cannotRemoveDocument:"Un módulo de documento no se puede quitar.",runSub:"Ejecutar Sub",runShortcut:"Ejecutar Sub (F5)",reset:"Restablecer",undo:"Deshacer",redo:"Rehacer",find:"Buscar",replace:"Reemplazar",procedure:"Procedimiento",declarations:"(Declaraciones)",object:"Objeto",general:"(General)",codePane:"{module} (Código)",codeHint:"Presione Esc y luego Tab para salir del código.",position:"Lín {line}, Col {column}",noModule:"Seleccione un módulo en el Explorador de proyectos para ver su código.",lockedTitle:"El proyecto no se puede ver",lockedMessage:"Este proyecto de VBA está bloqueado. Sus módulos no se pueden ver ni cambiar.",readOnly:"Solo lectura: el código no se puede cambiar.",running:"En ejecución",kindStandard:"Módulo",kindClass:"Módulo de clase",kindDocument:"Documento",kindForm:"UserForm",findWhat:"Buscar:",replaceWith:"Reemplazar con:",findNext:"Buscar siguiente",findPrevious:"Buscar anterior",replaceAll:"Reemplazar todo",matchCase:"Coincidir mayúsculas y minúsculas",wholeWord:"Solo palabras completas",closeFind:"Cerrar búsqueda",matchCount:"{current} de {total}",noMatches:"Sin coincidencias",replacedCount:"{count} reemplazados",immediate:"Inmediato",clearImmediate:"Borrar la ventana Inmediato",errorList:"Errores",noProblems:"No se encontraron problemas.",problemAt:"Línea {line}, columna {column}",severityError:"Error",severityWarning:"Advertencia",severityInfo:"Información",moreProblems:"No se muestran {count} problemas más.",immediateInput:"Instrucción inmediata",immediatePlaceholder:"Escriba una instrucción, o ? y una expresión, y presione Entrar",resizeExplorer:"Cambiar el tamaño del Explorador de proyectos",resizeBottom:"Cambiar el tamaño del panel inferior",hidePanel:"Ocultar panel",showPanel:"Mostrar panel",securityWarning:"ADVERTENCIA DE SEGURIDAD",securityRisk:"RIESGO DE SEGURIDAD",trustDisabled:"Las macros se han deshabilitado.",trustSigned:"Las macros se han deshabilitado. El proyecto está firmado por {publisher}, que no es de confianza.",trustSignedUnknown:"Las macros se han deshabilitado. El proyecto está firmado, pero su editor no es de confianza.",trustSuspicious:"Este proyecto de VBA parece peligroso, por lo que sus macros no se pueden habilitar.",trustInternet:"Las macros están bloqueadas porque este archivo procede de un origen no confiable.",dismissMacroWarning:"Cerrar aviso de macros",enableContent:"Habilitar contenido",details:"Detalles",autoExecTitle:"Qué se ejecuta automáticamente",autoExecIntro:"Habilitar el contenido ejecuta enseguida estos procedimientos:",autoExecNone:"Nada se ejecuta automáticamente al habilitar el contenido.",sessionNote:"Este entorno no proporciona objetos de documento a VBA.",macrosOff:"Las macros están desactivadas en esta aplicación.",enableToRun:"Las macros están deshabilitadas. Seleccione Habilitar contenido en la barra de mensajes para ejecutarlas.",projectLocked:"El proyecto está bloqueado.",projectUntrusted:"Este archivo contiene código VBA que su tipo de archivo no declara, por lo que el código nunca se muestra ni se ejecuta.",projectUnreadable:"No se pudo leer el proyecto VBA, por lo que sus macros no se pueden mostrar ni ejecutar.",errorTitle:"Microsoft Visual Basic",runtimeError:`Se ha producido el error '{number}' en tiempo de ejecución:

{description}`,compileError:`Error de compilación:

{description}`,runStopped:"La macro se detuvo: {message}",editFailed:"No se pudo realizar el cambio: {message}",groupObjectsExcel:"Microsoft Excel Objetos",groupObjectsWord:"Microsoft Word Objetos",groupObjectsPowerPoint:"Microsoft PowerPoint Objetos",groupObjectsVisio:"Objetos de Visio",groupForms:"Formularios",groupModules:"Módulos",groupClassModules:"Módulos de clase",saveMacrosTitle:"¿Conservar las macros?",saveMacrosMessage:"Este archivo tiene ahora un proyecto VBA, que su tipo de archivo actual no puede contener. ¿Guardarlo como archivo habilitado para macros (.{extension})? Elija No para guardarlo sin las macros.",noticeSignaturesRemoved:"El proyecto VBA cambió, por lo que se quitó su firma digital.",noticeMacroEnabled:"El archivo se guardó como archivo habilitado para macros (.{extension}).",noticeMacrosDropped:"El archivo se guardó sin sus macros.",...Ot.es,iconCritical:"Error",iconQuestion:"Pregunta",iconExclamation:"Advertencia",iconInformation:"Información",defaultTitle:"Visual Basic"},ef={ok:"OK",cancel:"Annuler",close:"Fermer",abort:"Abandonner",retry:"Réessayer",ignore:"Ignorer",yes:"Oui",no:"Non",macrosTitle:"Macro",macroName:"Nom de la macro :",macroList:"Macros",macrosIn:"Macros dans :",description:"Description",run:"Exécuter",stepInto:"Pas à pas détaillé",edit:"Modifier",create:"Créer",delete:"Supprimer",options:"Options...",noMacros:"Il n'y a aucune macro ici.",noDescription:"Aucune description.",stepIntoUnavailable:"Le pas à pas détaillé n'est pas disponible : cet éditeur n'a pas de débogueur.",macrosDisabled:"Les macros sont désactivées dans ce document.",createNeedsNewName:"Tapez un nouveau nom de macro pour créer une macro.",invalidMacroName:"Un nom de macro commence par une lettre et ne contient que des lettres, des chiffres et des traits de soulignement (255 caractères au plus).",deleteTitle:"Supprimer la macro",deleteMessage:"Voulez-vous supprimer la macro {name} ?",optionsTitle:"Options de macro",optionsMacro:"Nom de la macro : {name}",shortcutKey:"Touche de raccourci :",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Maj+",shortcutHint:"Tapez une lettre. Une majuscule ajoute Maj.",invalidShortcut:"La touche de raccourci doit être une seule lettre.",editorTitle:"Éditeur Visual Basic",editorTitleProject:"Éditeur Visual Basic - {project}",toolbar:"Standard",projectExplorer:"Projet - {project}",projectTree:"Explorateur de projets",showExplorer:"Explorateur de projets",properties:"Propriétés - {module}",nameProperty:"(Name)",invalidModuleName:"Un nom de module commence par une lettre et ne contient que des lettres, des chiffres et des traits de soulignement (31 caractères au plus).",duplicateModuleName:"Le nom {name} est déjà utilisé.",insert:"Insertion",insertModule:"Module",insertClassModule:"Module de classe",removeModule:"Supprimer {module}...",removeTitle:"Supprimer le module",removeMessage:"Voulez-vous supprimer {module} ? Son code est effacé.",removeConfirm:"Supprimer",cannotRemoveDocument:"Un module de document ne peut pas être supprimé.",runSub:"Exécuter Sub",runShortcut:"Exécuter Sub (F5)",reset:"Réinitialiser",undo:"Annuler",redo:"Rétablir",find:"Rechercher",replace:"Remplacer",procedure:"Procédure",declarations:"(Déclarations)",object:"Objet",general:"(Général)",codePane:"{module} (Code)",codeHint:"Appuyez sur Échap puis sur Tab pour quitter le code.",position:"Li {line}, Col {column}",noModule:"Sélectionnez un module dans l'Explorateur de projets pour voir son code.",lockedTitle:"Projet non affichable",lockedMessage:"Ce projet VBA est verrouillé. Ses modules ne peuvent être ni affichés ni modifiés.",readOnly:"Lecture seule : le code ne peut pas être modifié.",running:"En cours d'exécution",kindStandard:"Module",kindClass:"Module de classe",kindDocument:"Document",kindForm:"UserForm",findWhat:"Rechercher :",replaceWith:"Remplacer par :",findNext:"Suivant",findPrevious:"Précédent",replaceAll:"Remplacer tout",matchCase:"Respecter la casse",wholeWord:"Mot entier uniquement",closeFind:"Fermer la recherche",matchCount:"{current} sur {total}",noMatches:"Aucun résultat",replacedCount:"{count} remplacé(s)",immediate:"Exécution",clearImmediate:"Effacer la fenêtre Exécution",errorList:"Erreurs",noProblems:"Aucun problème trouvé.",problemAt:"Ligne {line}, colonne {column}",severityError:"Erreur",severityWarning:"Avertissement",severityInfo:"Information",moreProblems:"{count} autres problèmes ne sont pas listés.",immediateInput:"Instruction d'exécution",immediatePlaceholder:"Tapez une instruction, ou ? et une expression, puis appuyez sur Entrée",resizeExplorer:"Redimensionner l'Explorateur de projets",resizeBottom:"Redimensionner le volet inférieur",hidePanel:"Masquer le volet",showPanel:"Afficher le volet",securityWarning:"AVERTISSEMENT DE SÉCURITÉ",securityRisk:"RISQUE DE SÉCURITÉ",trustDisabled:"Les macros ont été désactivées.",trustSigned:"Les macros ont été désactivées. Le projet est signé par {publisher}, qui n'est pas approuvé.",trustSignedUnknown:"Les macros ont été désactivées. Le projet est signé, mais son éditeur n'est pas approuvé.",trustSuspicious:"Ce projet VBA semble dangereux, ses macros ne peuvent donc pas être activées.",trustInternet:"Les macros sont bloquées, car ce fichier provient d'une source non fiable.",dismissMacroWarning:"Fermer l’avertissement sur les macros",enableContent:"Activer le contenu",details:"Détails",autoExecTitle:"Ce qui s'exécute automatiquement",autoExecIntro:"Activer le contenu exécute aussitôt ces procédures :",autoExecNone:"Rien ne s'exécute automatiquement lorsque le contenu est activé.",sessionNote:"Cet environnement ne fournit pas d’objets de document à VBA.",macrosOff:"Les macros sont désactivées dans cette application.",enableToRun:"Les macros sont désactivées. Sélectionnez Activer le contenu dans la barre de messages pour les exécuter.",projectLocked:"Le projet est verrouillé.",projectUntrusted:"Ce fichier contient du code VBA que son type de fichier ne déclare pas : ce code n'est jamais affiché ni exécuté.",projectUnreadable:"Le projet VBA n'a pas pu être lu : ses macros ne peuvent être ni affichées ni exécutées.",errorTitle:"Microsoft Visual Basic",runtimeError:`Erreur d'exécution '{number}' :

{description}`,compileError:`Erreur de compilation :

{description}`,runStopped:"La macro a été arrêtée : {message}",editFailed:"La modification n'a pas pu être effectuée : {message}",groupObjectsExcel:"Microsoft Excel Objets",groupObjectsWord:"Microsoft Word Objets",groupObjectsPowerPoint:"Microsoft PowerPoint Objets",groupObjectsVisio:"Objets Visio",groupForms:"Feuilles",groupModules:"Modules",groupClassModules:"Modules de classe",saveMacrosTitle:"Conserver les macros ?",saveMacrosMessage:"Ce fichier contient maintenant un projet VBA, que son type de fichier actuel ne peut pas contenir. L'enregistrer comme fichier prenant en charge les macros (.{extension}) ? Choisissez Non pour l'enregistrer sans les macros.",noticeSignaturesRemoved:"Le projet VBA a changé : sa signature numérique a été supprimée.",noticeMacroEnabled:"Le fichier a été enregistré comme fichier prenant en charge les macros (.{extension}).",noticeMacrosDropped:"Le fichier a été enregistré sans ses macros.",...Ot.fr,iconCritical:"Erreur",iconQuestion:"Question",iconExclamation:"Avertissement",iconInformation:"Information",defaultTitle:"Visual Basic"},tf={ok:"OK",cancel:"キャンセル",close:"閉じる",abort:"中止",retry:"再試行",ignore:"無視",yes:"はい",no:"いいえ",macrosTitle:"マクロ",macroName:"マクロ名:",macroList:"マクロ",macrosIn:"マクロの保存先:",description:"説明",run:"実行",stepInto:"ステップ イン",edit:"編集",create:"作成",delete:"削除",options:"オプション...",noMacros:"ここにはマクロがありません。",noDescription:"説明はありません。",stepIntoUnavailable:"ステップ インは使用できません: このエディターにはデバッガーがありません。",macrosDisabled:"このドキュメントではマクロが無効になっています。",createNeedsNewName:"マクロを作成するには、新しいマクロ名を入力してください。",invalidMacroName:"マクロ名は文字で始め、文字、数字、アンダースコアのみを使用します (255 文字以内)。",deleteTitle:"マクロの削除",deleteMessage:"マクロ {name} を削除しますか?",optionsTitle:"マクロ オプション",optionsMacro:"マクロ名: {name}",shortcutKey:"ショートカット キー:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"文字を 1 つ入力します。大文字にすると Shift が加わります。",invalidShortcut:"ショートカット キーは 1 文字にする必要があります。",editorTitle:"Visual Basic Editor",editorTitleProject:"Visual Basic Editor - {project}",toolbar:"標準",projectExplorer:"プロジェクト - {project}",projectTree:"プロジェクト エクスプローラー",showExplorer:"プロジェクト エクスプローラー",properties:"プロパティ - {module}",nameProperty:"(オブジェクト名)",invalidModuleName:"モジュール名は文字で始め、文字、数字、アンダースコアのみを使用します (31 文字以内)。",duplicateModuleName:"名前 {name} は既に使われています。",insert:"挿入",insertModule:"標準モジュール",insertClassModule:"クラス モジュール",removeModule:"{module} の解放...",removeTitle:"モジュールの解放",removeMessage:"{module} を解放しますか? コードは削除されます。",removeConfirm:"解放",cannotRemoveDocument:"ドキュメント モジュールは解放できません。",runSub:"Sub の実行",runShortcut:"Sub の実行 (F5)",reset:"リセット",undo:"元に戻す",redo:"やり直し",find:"検索",replace:"置換",procedure:"プロシージャ",declarations:"(Declarations)",object:"オブジェクト",general:"(General)",codePane:"{module} (コード)",codeHint:"Esc キーを押してから Tab キーを押すと、コードから移動します。",position:"行 {line}、列 {column}",noModule:"プロジェクト エクスプローラーでモジュールを選ぶと、そのコードが表示されます。",lockedTitle:"プロジェクトは表示できません",lockedMessage:"この VBA プロジェクトはロックされています。モジュールの表示や変更はできません。",readOnly:"読み取り専用: コードは変更できません。",running:"実行中",kindStandard:"標準モジュール",kindClass:"クラス モジュール",kindDocument:"ドキュメント",kindForm:"ユーザー フォーム",findWhat:"検索する文字列:",replaceWith:"置換後の文字列:",findNext:"次を検索",findPrevious:"前を検索",replaceAll:"すべて置換",matchCase:"大文字と小文字を区別する",wholeWord:"完全に一致する単語だけを検索する",closeFind:"検索を閉じる",matchCount:"{current} / {total}",noMatches:"一致なし",replacedCount:"{count} 件置換しました",immediate:"イミディエイト",clearImmediate:"イミディエイト ウィンドウをクリア",errorList:"エラー",noProblems:"問題は見つかりませんでした。",problemAt:"{line} 行、{column} 列",severityError:"エラー",severityWarning:"警告",severityInfo:"情報",moreProblems:"ほかに {count} 件の問題があります (一覧には表示されません)。",immediateInput:"イミディエイト ステートメント",immediatePlaceholder:"ステートメント、または ? と式を入力して Enter キーを押します",resizeExplorer:"プロジェクト エクスプローラーのサイズを変更",resizeBottom:"下部ウィンドウのサイズを変更",hidePanel:"ウィンドウを非表示",showPanel:"ウィンドウを表示",securityWarning:"セキュリティの警告",securityRisk:"セキュリティ リスク",trustDisabled:"マクロが無効にされました。",trustSigned:"マクロが無効にされました。このプロジェクトは {publisher} によって署名されていますが、信頼されていません。",trustSignedUnknown:"マクロが無効にされました。このプロジェクトは署名されていますが、発行元が信頼されていません。",trustSuspicious:"この VBA プロジェクトは安全でない可能性があるため、マクロを有効にできません。",trustInternet:"このファイルは信頼されていないソースから取得されたため、マクロがブロックされています。",dismissMacroWarning:"マクロの警告を閉じる",enableContent:"コンテンツの有効化",details:"詳細",autoExecTitle:"自動的に実行されるもの",autoExecIntro:"コンテンツを有効にすると、次のプロシージャがすぐに実行されます:",autoExecNone:"コンテンツを有効にしても、自動的に実行されるものはありません。",sessionNote:"この環境では VBA からドキュメント オブジェクトを使用できません。",macrosOff:"このアプリではマクロがオフになっています。",enableToRun:"マクロは無効になっています。実行するには、メッセージ バーの [コンテンツの有効化] を選択してください。",projectLocked:"プロジェクトはロックされています。",projectUntrusted:"このファイルには、ファイルの種類が宣言していない VBA コードが含まれているため、そのコードは表示も実行もされません。",projectUnreadable:"VBA プロジェクトを読み取れなかったため、マクロを表示または実行できません。",errorTitle:"Microsoft Visual Basic",runtimeError:`実行時エラー '{number}':

{description}`,compileError:`コンパイル エラー:

{description}`,runStopped:"マクロは停止されました: {message}",editFailed:"変更できませんでした: {message}",groupObjectsExcel:"Microsoft Excel Objects",groupObjectsWord:"Microsoft Word Objects",groupObjectsPowerPoint:"Microsoft PowerPoint Objects",groupObjectsVisio:"Visio Objects",groupForms:"フォーム",groupModules:"標準モジュール",groupClassModules:"クラス モジュール",saveMacrosTitle:"マクロを保持しますか?",saveMacrosMessage:"このファイルには VBA プロジェクトが含まれるようになりましたが、現在のファイルの種類では保存できません。マクロ有効ファイル (.{extension}) として保存しますか? [いいえ] を選ぶと、マクロなしで保存されます。",noticeSignaturesRemoved:"VBA プロジェクトが変更されたため、デジタル署名は削除されました。",noticeMacroEnabled:"ファイルはマクロ有効ファイル (.{extension}) として保存されました。",noticeMacrosDropped:"ファイルはマクロなしで保存されました。",...Ot.ja,iconCritical:"エラー",iconQuestion:"質問",iconExclamation:"警告",iconInformation:"情報",defaultTitle:"Visual Basic"},rf={ok:"확인",cancel:"취소",close:"닫기",abort:"중단",retry:"다시 시도",ignore:"무시",yes:"예",no:"아니요",macrosTitle:"매크로",macroName:"매크로 이름:",macroList:"매크로",macrosIn:"매크로 위치:",description:"설명",run:"실행",stepInto:"한 단계씩 코드 실행",edit:"편집",create:"만들기",delete:"삭제",options:"옵션...",noMacros:"여기에는 매크로가 없습니다.",noDescription:"설명이 없습니다.",stepIntoUnavailable:"한 단계씩 코드 실행을 사용할 수 없습니다. 이 편집기에는 디버거가 없습니다.",macrosDisabled:"이 문서에서는 매크로를 사용할 수 없습니다.",createNeedsNewName:"매크로를 만들려면 새 매크로 이름을 입력하세요.",invalidMacroName:"매크로 이름은 문자로 시작하고 문자, 숫자, 밑줄만 사용합니다(최대 255자).",deleteTitle:"매크로 삭제",deleteMessage:"{name} 매크로를 삭제하시겠습니까?",optionsTitle:"매크로 옵션",optionsMacro:"매크로 이름: {name}",shortcutKey:"바로 가기 키:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"문자 하나를 입력하세요. 대문자를 입력하면 Shift가 추가됩니다.",invalidShortcut:"바로 가기 키는 문자 하나여야 합니다.",editorTitle:"Visual Basic 편집기",editorTitleProject:"Visual Basic 편집기 - {project}",toolbar:"표준",projectExplorer:"프로젝트 - {project}",projectTree:"프로젝트 탐색기",showExplorer:"프로젝트 탐색기",properties:"속성 - {module}",nameProperty:"(이름)",invalidModuleName:"모듈 이름은 문자로 시작하고 문자, 숫자, 밑줄만 사용합니다(최대 31자).",duplicateModuleName:"{name} 이름은 이미 사용 중입니다.",insert:"삽입",insertModule:"모듈",insertClassModule:"클래스 모듈",removeModule:"{module} 제거...",removeTitle:"모듈 제거",removeMessage:"{module}을(를) 제거하시겠습니까? 코드가 삭제됩니다.",removeConfirm:"제거",cannotRemoveDocument:"문서 모듈은 제거할 수 없습니다.",runSub:"Sub 실행",runShortcut:"Sub 실행 (F5)",reset:"재설정",undo:"실행 취소",redo:"다시 실행",find:"찾기",replace:"바꾸기",procedure:"프로시저",declarations:"(선언)",object:"개체",general:"(일반)",codePane:"{module} (코드)",codeHint:"코드에서 나가려면 Esc 키를 누른 다음 Tab 키를 누르세요.",position:"줄 {line}, 열 {column}",noModule:"프로젝트 탐색기에서 모듈을 선택하면 해당 코드가 표시됩니다.",lockedTitle:"프로젝트를 볼 수 없음",lockedMessage:"이 VBA 프로젝트는 잠겨 있습니다. 모듈을 보거나 변경할 수 없습니다.",readOnly:"읽기 전용: 코드를 변경할 수 없습니다.",running:"실행 중",kindStandard:"모듈",kindClass:"클래스 모듈",kindDocument:"문서",kindForm:"사용자 정의 폼",findWhat:"찾을 내용:",replaceWith:"바꿀 내용:",findNext:"다음 찾기",findPrevious:"이전 찾기",replaceAll:"모두 바꾸기",matchCase:"대/소문자 구분",wholeWord:"단어 단위로",closeFind:"찾기 닫기",matchCount:"{current}/{total}",noMatches:"일치 항목 없음",replacedCount:"{count}개 바꿈",immediate:"직접 실행",clearImmediate:"직접 실행 창 지우기",errorList:"오류",noProblems:"문제가 없습니다.",problemAt:"{line}줄, {column}열",severityError:"오류",severityWarning:"경고",severityInfo:"정보",moreProblems:"{count}개의 문제가 더 있지만 표시되지 않습니다.",immediateInput:"직접 실행 문",immediatePlaceholder:"문을 입력하거나 ?와 식을 입력한 다음 Enter 키를 누르세요",resizeExplorer:"프로젝트 탐색기 크기 조정",resizeBottom:"아래쪽 창 크기 조정",hidePanel:"창 숨기기",showPanel:"창 표시",securityWarning:"보안 경고",securityRisk:"보안 위험",trustDisabled:"매크로를 사용할 수 없도록 설정했습니다.",trustSigned:"매크로를 사용할 수 없도록 설정했습니다. 이 프로젝트는 {publisher}이(가) 서명했지만 신뢰할 수 없는 게시자입니다.",trustSignedUnknown:"매크로를 사용할 수 없도록 설정했습니다. 이 프로젝트는 서명되었지만 게시자를 신뢰할 수 없습니다.",trustSuspicious:"이 VBA 프로젝트는 안전하지 않은 것으로 보여 매크로를 사용하도록 설정할 수 없습니다.",trustInternet:"이 파일은 신뢰할 수 없는 원본에서 왔으므로 매크로가 차단되었습니다.",dismissMacroWarning:"매크로 경고 닫기",enableContent:"콘텐츠 사용",details:"세부 정보",autoExecTitle:"자동으로 실행되는 항목",autoExecIntro:"콘텐츠를 사용하도록 설정하면 다음 프로시저가 바로 실행됩니다.",autoExecNone:"콘텐츠를 사용하도록 설정해도 자동으로 실행되는 항목은 없습니다.",sessionNote:"이 환경에서는 VBA에 문서 개체를 제공하지 않습니다.",macrosOff:"이 앱에서는 매크로가 꺼져 있습니다.",enableToRun:"매크로를 사용할 수 없습니다. 실행하려면 메시지 표시줄에서 [콘텐츠 사용]을 선택하세요.",projectLocked:"프로젝트가 잠겨 있습니다.",projectUntrusted:"이 파일에는 파일 형식이 선언하지 않은 VBA 코드가 있으므로 이 코드는 표시되거나 실행되지 않습니다.",projectUnreadable:"VBA 프로젝트를 읽을 수 없으므로 매크로를 표시하거나 실행할 수 없습니다.",errorTitle:"Microsoft Visual Basic",runtimeError:`런타임 오류 '{number}':

{description}`,compileError:`컴파일 오류:

{description}`,runStopped:"매크로가 중지되었습니다: {message}",editFailed:"변경할 수 없습니다: {message}",groupObjectsExcel:"Microsoft Excel 개체",groupObjectsWord:"Microsoft Word 개체",groupObjectsPowerPoint:"Microsoft PowerPoint 개체",groupObjectsVisio:"Visio 개체",groupForms:"폼",groupModules:"모듈",groupClassModules:"클래스 모듈",saveMacrosTitle:"매크로를 유지하시겠습니까?",saveMacrosMessage:"이제 이 파일에 VBA 프로젝트가 있지만 현재 파일 형식으로는 저장할 수 없습니다. 매크로 사용 파일(.{extension})로 저장하시겠습니까? 매크로 없이 저장하려면 [아니요]를 선택하세요.",noticeSignaturesRemoved:"VBA 프로젝트가 변경되어 디지털 서명이 제거되었습니다.",noticeMacroEnabled:"파일이 매크로 사용 파일(.{extension})로 저장되었습니다.",noticeMacrosDropped:"파일이 매크로 없이 저장되었습니다.",...Ot.ko,iconCritical:"오류",iconQuestion:"질문",iconExclamation:"경고",iconInformation:"정보",defaultTitle:"Visual Basic"},nf={ok:"确定",cancel:"取消",close:"关闭",abort:"中止",retry:"重试",ignore:"忽略",yes:"是",no:"否",macrosTitle:"宏",macroName:"宏名:",macroList:"宏",macrosIn:"位置:",description:"说明",run:"执行",stepInto:"单步执行",edit:"编辑",create:"创建",delete:"删除",options:"选项...",noMacros:"此处没有宏。",noDescription:"没有说明。",stepIntoUnavailable:"无法单步执行: 此编辑器没有调试器。",macrosDisabled:"此文档中的宏已被禁用。",createNeedsNewName:"键入新的宏名以创建宏。",invalidMacroName:"宏名必须以字母开头，只能包含字母、数字和下划线 (最多 255 个字符)。",deleteTitle:"删除宏",deleteMessage:"是否删除宏 {name}?",optionsTitle:"宏选项",optionsMacro:"宏名: {name}",shortcutKey:"快捷键:",shortcutCtrl:"Ctrl+",shortcutCtrlShift:"Ctrl+Shift+",shortcutHint:"键入一个字母。大写字母会加上 Shift。",invalidShortcut:"快捷键必须是单个字母。",editorTitle:"Visual Basic 编辑器",editorTitleProject:"Visual Basic 编辑器 - {project}",toolbar:"标准",projectExplorer:"工程 - {project}",projectTree:"工程资源管理器",showExplorer:"工程资源管理器",properties:"属性 - {module}",nameProperty:"(名称)",invalidModuleName:"模块名必须以字母开头，只能包含字母、数字和下划线 (最多 31 个字符)。",duplicateModuleName:"名称 {name} 已被使用。",insert:"插入",insertModule:"模块",insertClassModule:"类模块",removeModule:"移除 {module}...",removeTitle:"移除模块",removeMessage:"是否移除 {module}? 其代码将被删除。",removeConfirm:"移除",cannotRemoveDocument:"无法移除文档模块。",runSub:"运行子过程",runShortcut:"运行子过程 (F5)",reset:"重新设置",undo:"撤消",redo:"重做",find:"查找",replace:"替换",procedure:"过程",declarations:"(声明)",object:"对象",general:"(通用)",codePane:"{module} (代码)",codeHint:"按 Esc 键，然后按 Tab 键离开代码。",position:"行 {line}，列 {column}",noModule:"在工程资源管理器中选择一个模块以查看其代码。",lockedTitle:"工程不可查看",lockedMessage:"此 VBA 工程已锁定。无法查看或更改其模块。",readOnly:"只读: 无法更改代码。",running:"正在运行",kindStandard:"模块",kindClass:"类模块",kindDocument:"文档",kindForm:"用户窗体",findWhat:"查找内容:",replaceWith:"替换为:",findNext:"查找下一个",findPrevious:"查找上一个",replaceAll:"全部替换",matchCase:"区分大小写",wholeWord:"全字匹配",closeFind:"关闭查找",matchCount:"第 {current} 个，共 {total} 个",noMatches:"无匹配项",replacedCount:"已替换 {count} 处",immediate:"立即窗口",clearImmediate:"清除立即窗口",errorList:"错误",noProblems:"未发现问题。",problemAt:"第 {line} 行，第 {column} 列",severityError:"错误",severityWarning:"警告",severityInfo:"信息",moreProblems:"还有 {count} 个问题未列出。",immediateInput:"立即语句",immediatePlaceholder:"键入语句，或键入 ? 和表达式，然后按 Enter",resizeExplorer:"调整工程资源管理器的大小",resizeBottom:"调整底部窗格的大小",hidePanel:"隐藏窗格",showPanel:"显示窗格",securityWarning:"安全警告",securityRisk:"安全风险",trustDisabled:"宏已被禁用。",trustSigned:"宏已被禁用。此工程由 {publisher} 签名，但该发布者不受信任。",trustSignedUnknown:"宏已被禁用。此工程已签名，但其发布者不受信任。",trustSuspicious:"此 VBA 工程看起来不安全，因此无法启用其宏。",trustInternet:"由于此文件来自不受信任的来源，宏已被阻止。",dismissMacroWarning:"关闭宏警告",enableContent:"启用内容",details:"详细信息",autoExecTitle:"自动运行的内容",autoExecIntro:"启用内容会立即运行以下过程:",autoExecNone:"启用内容时不会自动运行任何内容。",sessionNote:"此环境不向 VBA 提供文档对象。",macrosOff:"此应用已关闭宏。",enableToRun:"宏已被禁用。请在消息栏中选择“启用内容”以运行宏。",projectLocked:"工程已锁定。",projectUntrusted:"此文件包含其文件类型未声明的 VBA 代码,因此该代码永远不会显示或运行。",projectUnreadable:"无法读取 VBA 工程,因此无法显示或运行其中的宏。",errorTitle:"Microsoft Visual Basic",runtimeError:`运行时错误 '{number}':

{description}`,compileError:`编译错误:

{description}`,runStopped:"宏已停止:{message}",editFailed:"无法进行此更改:{message}",groupObjectsExcel:"Microsoft Excel 对象",groupObjectsWord:"Microsoft Word 对象",groupObjectsPowerPoint:"Microsoft PowerPoint 对象",groupObjectsVisio:"Visio 对象",groupForms:"窗体",groupModules:"模块",groupClassModules:"类模块",saveMacrosTitle:"保留宏?",saveMacrosMessage:"此文件现在包含 VBA 工程,而其当前文件类型无法保存它。是否另存为启用宏的文件(.{extension})?选择“否”将不带宏保存。",noticeSignaturesRemoved:"VBA 工程已更改,因此已删除其数字签名。",noticeMacroEnabled:"文件已保存为启用宏的文件(.{extension})。",noticeMacrosDropped:"文件已保存,但未包含其中的宏。",...Ot["zh-CN"],iconCritical:"错误",iconQuestion:"问题",iconExclamation:"警告",iconInformation:"信息",defaultTitle:"Visual Basic"},of={en:Zh,fr:ef,de:Xh,es:Qh,"zh-CN":nf,ja:tf,ko:rf};function nt(t,e){let r=of[fu(t)];return e?{...r,...e}:r}function sf(t,e){return t.replace(/\{(\w+)\}/g,(r,n)=>n in e?String(e[n]):r)}function Vt(t){return(e,r)=>r?sf(t[e],r):t[e]}function af(t){let e=new Set;for(let n of t)n.object&&e.add(n.object);let r=new Intl.Collator(void 0,{sensitivity:"base"});return[...e].sort((n,o)=>r.compare(n,o))}function fi(t,e){return t.filter(r=>(r.object??"")===e)}function uf(t){let e=t.object?`${t.object}_`:"",r=e&&t.name.toLowerCase().startsWith(e.toLowerCase())?t.name.slice(e.length):t.name;return t.kind?`${r} (${t.kind})`:r}function cf(t){let{procedures:e,current:r,t:n}=t,o=(r==null?void 0:r.object)??"",i=af(e),s=fi(e,o),a=u=>{var d;let c=u.target.value;t.reveal(c?((d=fi(e,c)[0])==null?void 0:d.line)??1:1)};return A`<div class="bar"
		><select class="object" aria-label=${n("object")} @change=${a}
			><option value="" ?selected=${!o}>${n("general")}</option
			>${i.map(u=>A`<option value=${u} ?selected=${u===o}>${u}</option>`)}</select
		><select
			class="procedure"
			aria-label=${n("procedure")}
			@change=${u=>t.reveal(Number(u.target.value)||1)}
			>${o?P:A`<option value="0" ?selected=${!r}>${n("declarations")}</option>`}${s.map(u=>A`<option value=${u.line} ?selected=${u===r}
						>${uf(u)}</option
					>`)}</select
		><span class="position">${n("position",t.caret)}</span>${t.readOnly?A`<span class="read-only">${n("readOnly")}</span>`:P}</div
	>`}function lf(t){let e=[0],r=t.indexOf(`
`);for(;r!==-1;)e.push(r+1),r=t.indexOf(`
`,r+1);return e}function rt(t,e){let r=0,n=t.length-1;for(;r<n;){let o=r+n+1>>1;(t[o]??0)<=e?r=o:n=o-1}return r}function On(t,e){let r=rt(t,e);return{line:r+1,column:e-(t[r]??0)+1}}function df(t,e,r,n=1){let o=Math.min(Math.max(0,Math.trunc(r)-1),t.length-1),i=t[o]??0,s=o+1<t.length?(t[o+1]??e.length)-1:e.length;return Math.min(i+Math.max(0,Math.trunc(n)-1),s)}function hf(t){return t.split(`
`).map(e=>e.endsWith("\r")?e.slice(0,-1):e)}function Co(t){return/[ \t]_[ \t]*$/.test(t)}function ff(t,e,r=64){let n=e;for(;n>0&&e-n<r&&Co(t[n-1]??"");)n--;return n}function Ua(t){var e;return((e=/^[ \t]*/.exec(t))==null?void 0:e[0])??""}function pi(t,e){let r=null;for(let n of t)n.line<=e&&(!r||n.line>=r.line)&&(r=n);return r}function pf(t,e){let r=e;for(;r<t.length&&/[\p{L}\p{N}_]/u.test(t[r]??"");)r++;return Math.max(r,Math.min(e+1,t.length))}function _a(t,e,r,n=1e4){if(!e)return[];let o=r.matchCase?t:t.toLocaleLowerCase(),i=r.matchCase?e:e.toLocaleLowerCase(),s=o.length===t.length&&i.length===e.length,a=s?o:t,u=s?i:e,c=/[\p{L}\p{N}_]/u,d=[],f=a.indexOf(u);for(;f!==-1&&d.length<n;){let p=f+u.length;(!r.wholeWord||!c.test(t[f-1]??"")&&!c.test(t[p]??""))&&d.push(f),f=a.indexOf(u,f+Math.max(1,u.length))}return d}var mf={open:!1,replace:!1,query:"",replacement:"",matchCase:!1,wholeWord:!1,matches:[],current:-1,note:""};function Cn(t,e,r){let n=t.open?_a(e,t.query,t):[],o=n.length?Math.max(0,n.findIndex(i=>i>=r)):-1;return{...t,matches:n,current:o}}function gf(t,e){let r=_a(t,e.query,e,Number.POSITIVE_INFINITY),n=r[0];if(n===void 0)return null;let o=(r.at(-1)??n)+e.query.length,i="",s=n;for(let a of r)i+=t.slice(s,a)+e.replacement,s=a+e.query.length;return{at:n,removed:t.slice(n,o),inserted:i,count:r.length}}function mi(t,e,r){let{matches:n}=t;if(!n.length)return{...t,current:-1};let o;if(r){o=-1;for(let i=n.length-1;i>=0;i--)if((n[i]??0)<e){o=i;break}o<0&&(o=n.length-1)}else o=n.findIndex(i=>i>=e),o<0&&(o=0);return{...t,current:o}}function bf(t,e){return t.note?t.note:t.query?t.matches.length?e("matchCount",{current:t.current+1,total:t.matches.length}):e("noMatches"):""}function Cf(t,e,r,n){if(!t.open)return P;let o=s=>{s.isComposing||(s.key==="Enter"||s.key==="F3"?(s.preventDefault(),n.step(s.shiftKey)):s.key==="Escape"&&(s.preventDefault(),s.stopPropagation(),n.close()))},i=!t.matches.length||r;return A`<div class="find" role="search" aria-label=${e("find")} @keydown=${o}
		><label
			><span>${e("findWhat")}</span
			><input
				class="find-query"
				type="text"
				autocomplete="off"
				spellcheck="false"
				aria-describedby="find-status"
				.value=${et(t.query)}
				@input=${s=>n.change({query:s.target.value,note:""})} /></label
		>${t.replace?A`<label
						><span>${e("replaceWith")}</span
						><input
							class="find-replacement"
							type="text"
							autocomplete="off"
							spellcheck="false"
							.value=${et(t.replacement)}
							@input=${s=>n.change({replacement:s.target.value})}
					/></label>`:P}<label class="check"
			><input
				type="checkbox"
				.checked=${et(t.matchCase)}
				@change=${s=>n.change({matchCase:s.target.checked,note:""})}
			/><span>${e("matchCase")}</span></label
		><label class="check"
			><input
				type="checkbox"
				.checked=${et(t.wholeWord)}
				@change=${s=>n.change({wholeWord:s.target.checked,note:""})}
			/><span>${e("wholeWord")}</span></label
		><button
			type="button"
			data-action="find-previous"
			?disabled=${!t.matches.length}
			@click=${()=>n.step(!0)}
			>${e("findPrevious")}</button
		><button
			type="button"
			data-action="find-next"
			?disabled=${!t.matches.length}
			@click=${()=>n.step(!1)}
			>${e("findNext")}</button
		>${t.replace?A`<button
							type="button"
							data-action="replace"
							?disabled=${i}
							@click=${n.replaceOne}
							>${e("replace")}</button
						><button
							type="button"
							data-action="replace-all"
							?disabled=${i}
							@click=${n.replaceAll}
							>${e("replaceAll")}</button
						>`:P}<span id="find-status" class="find-status" role="status" aria-live="polite"
			>${bf(t,e)}</span
		><button
			type="button"
			class="find-close"
			aria-label=${e("closeFind")}
			title=${e("closeFind")}
			@click=${n.close}
			>×</button
		></div
	>`}var vf=class{constructor(t){g(this,"host");this.host=t}open(t){let{area:e,code:r}=this.host,n=e?r.slice(e.selectionStart,e.selectionEnd):"",o=n&&!n.includes(`
`)?n:this.host.find.query;this.host.find=Cn({...this.host.find,open:!0,replace:t,query:o,note:""},r,this.host.anchor);let i=this.host.renderRoot.querySelector(".find-query");i==null||i.select(),i==null||i.focus()}step(t){let e=this.host.area,r=t?(e==null?void 0:e.selectionStart)??0:(e==null?void 0:e.selectionEnd)??0;if(!this.host.find.open||!this.host.find.query)return this.open(!1);this.host.find=mi(this.host.find,r,t),this.selectMatch()}selectMatch(){let{find:t}=this.host,e=t.matches[t.current];e!==void 0&&this.host.select(e,e+t.query.length)}replaceOne(){let{find:t}=this.host,e=t.matches[t.current];e!==void 0&&(this.host.replace(e,e+t.query.length,t.replacement),this.host.find=mi(this.host.find,e+t.replacement.length,!1),this.selectMatch())}replaceAll(){let t=this.host.readOnly?null:gf(this.host.code,this.host.find);t&&(this.host.replace(t.at,t.at+t.removed.length,t.inserted,[t.at,t.at]),this.host.find={...this.host.find,note:this.host.t("replacedCount",{count:t.count})})}get actions(){return{change:t=>{this.host.find=Cn({...this.host.find,...t},this.host.code,this.host.anchor),t.query!==void 0&&this.selectMatch()},step:t=>this.step(t),replaceOne:()=>this.replaceOne(),replaceAll:()=>this.replaceAll(),close:()=>{this.host.find={...this.host.find,open:!1,matches:[],current:-1},this.host.focusCode()}}}},Br=4;function Ef(t,e,r,n){let o=rt(e,r),i=rt(e,Math.max(r,n-(n>r?1:0))),s=n-r>=Bf(t,e,o)&&n>r;if(o===i&&!s){let a=r-(e[o]??0),u=" ".repeat(Br-a%Br);return{start:r,end:n,insert:u,select:[r+u.length,r+u.length]}}return Wa(t,e,o,i,1)}function xf(t,e,r,n){let o=rt(e,r),i=rt(e,Math.max(r,n-(n>r?1:0)));return Wa(t,e,o,i,-1)}function Bf(t,e,r){let n=e[r]??0;return(r+1<e.length?(e[r+1]??t.length)-1:t.length)-n}function Wa(t,e,r,n,o){let i=e[r]??0,s=n+1<e.length?(e[n+1]??t.length)-1:t.length,a=t.slice(i,s).split(`
`).map(u=>{if(o>0)return u.trim()?" ".repeat(Br)+u:u;let c=Ua(u),d=0,f=0;for(;d<c.length&&f<Br;)f+=c[d]==="	"?Br:1,d++;return u.slice(d)}).join(`
`);return{start:i,end:s,insert:a,select:[i,i+a.length]}}function wf(t,e,r,n){let o=rt(e,r),i=`
${Ua(t.slice(e[o]??0,r))}`;return{start:r,end:n,insert:i,select:[r+i.length,r+i.length]}}var yf=class{constructor(t){g(this,"host");g(this,"leaving",!1);this.host=t}apply(t,e){let r=t(this.host.code,this.host.offsets,e.selectionStart,e.selectionEnd);this.host.replace(r.start,r.end,r.insert,r.select)}keydown(t){let e=this.host.area;if(!e||t.isComposing)return;this.host.noteSelection();let r=this.leaving;this.leaving=!1;let n=t.ctrlKey||t.metaKey,o=t.key.length===1?t.key.toLowerCase():t.key;if(o==="Escape")t.preventDefault(),t.stopPropagation(),this.leaving=!0;else if(o==="Tab"&&!n&&!t.altKey){if(r||this.host.readOnly)return;t.preventDefault(),this.apply(t.shiftKey?xf:Ef,e)}else if(o==="Enter"&&!n&&!t.altKey&&!t.shiftKey){if(this.host.readOnly)return;t.preventDefault(),this.apply(wf,e)}else n&&!t.altKey&&(o==="z"||o==="y")?(t.preventDefault(),o==="y"||t.shiftKey?this.host.redo():this.host.undo()):n&&!t.altKey&&(o==="f"||o==="h")?(t.preventDefault(),this.host.openFind(o==="h"&&!this.host.readOnly)):o==="F3"&&(t.preventDefault(),this.host.findStep(t.shiftKey))}beforeInput(t){if(t.inputType==="historyUndo"||t.inputType==="historyRedo"){t.preventDefault(),t.inputType==="historyUndo"?this.host.undo():this.host.redo();return}this.host.noteSelection()}},Io=2e3,za=2e3,kf=500,Af=4e3,Df=class{constructor(){g(this,"cache",new Map);g(this,"lastMs",0);g(this,"lastLines",0)}reset(){this.cache.clear()}tokens(t,e,r,n){if(this.lastMs=0,!n)return t.slice(e,r).map(()=>[]);let o=s=>{let a=this.cache.get(s);return!!a&&a.text===t[s]&&a.continued===Co(t[s-1]??"")},i=!1;for(let s=e;s<r&&!i;s++)i=!o(s);return i&&this.fill(t,e,r,n),t.slice(e,r).map((s,a)=>{var u;return((u=this.cache.get(e+a))==null?void 0:u.tokens)??[]})}fill(t,e,r,n){var m;this.cache.size>Af&&this.cache.clear();let o=ff(t,e),i=t.slice(o,r).map(b=>b.length>Io?"":b),s=[],a=0;for(let b of i)s.push(a),a+=b.length+1;let u=performance.now(),c=[];try{c=n(i.join(`
`))}catch{c=[]}this.lastMs=performance.now()-u,this.lastLines=i.length;let d=i.map(()=>[]),f=0,p=Array.isArray(c)?[...c].sort((b,E)=>b.start-E.start):[];for(let b of p)if(b.end>b.start){for(;f+1<s.length&&(s[f+1]??0)<=b.start;)f++;for(let E=f;E<i.length;E++){let C=s[E]??0,x=((m=i[E])==null?void 0:m.length)??0;if(b.start>=C+x+1)continue;if(b.end<=C)break;let D=Math.max(0,b.start-C),$=Math.min(x,b.end-C),M=d[E];$>D&&M&&M.length<za&&M.push({kind:b.kind,start:D,end:$})}}t.slice(o,r).forEach((b,E)=>{let C=o+E;this.cache.set(C,{text:b,continued:Co(t[C-1]??""),tokens:d[E]??[]})})}},jr=(t,e,r)=>Math.min(Math.max(t,e),r);function Ff(t,e,r,n=0,o=t.length){let i=jr(n,0,t.length),s=jr(o,i,t.length);if(s<=i)return[];let a=[...e].sort((x,D)=>x.start-D.start),u=[],c=i;for(let x of a){if(u.length>=za)break;let D=Math.max(x.start,c),$=Math.min(x.end,s);$<=D||(u.push({kind:x.kind,start:D,end:$}),c=$)}let d=[];for(let x of r){if(d.length>=2*kf)break;let D=jr(x.start,i,s),$=jr(x.end,i,s);$<=D||(d.push({at:D,className:x.className,delta:1}),d.push({at:$,className:x.className,delta:-1}))}d.sort((x,D)=>x.at-D.at||x.delta-D.delta);let f=new Set([i,s]);for(let x of u)f.add(x.start).add(x.end);for(let x of d)f.add(x.at);let p=[...f].sort((x,D)=>x-D),m=[],b=[],E=0,C=0;for(let x=0;x+1<p.length;x++){let D=p[x],$=p[x+1];for(;C<d.length&&d[C].at<=D;){let{className:_,delta:le}=d[C++];le>0?m.push(_):m.splice(m.indexOf(_),1)}for(;E<u.length&&u[E].end<=D;)E++;let M=u[E],q=[M&&M.start<=D?`t-${M.kind}`:"",...m].filter(Boolean).join(" "),V=b.at(-1);V&&V.className===q?V.text+=t.slice(D,$):b.push({text:t.slice(D,$),className:q})}return b}var Ht=19,gi=40,Sf=40;function bi(t,e,r){let n=Math.floor(Math.max(0,t)/Ht),o=e>0?Math.ceil(e/Ht)+1:Sf;return{from:Math.max(0,n-gi),to:Math.min(r,n+o+gi)}}var Mf={error:"sq-error",warning:"sq-warning",info:"sq-info"};function Tf(t,e,r){let n=new Map;for(let o of e){let i=Math.trunc(o.line)-1;if(i<r.from||i>=r.to)continue;let s=t[i]??"",a=Math.min(Math.max(0,Math.trunc(o.column)-1),Math.max(0,s.length-1)),u=o.length?Math.min(s.length,a+o.length):pf(s,a),c=n.get(i)??[];c.push({start:a,end:Math.max(u,a+1),className:Mf[o.severity]??"sq-error"}),n.set(i,c)}return n}function $f(t,e,r,n){if(!e.open||!e.query)return;let o=t[r.from]??0,i=t[r.to]??Number.POSITIVE_INFINITY,s=0,a=e.matches.length;for(;s<a;){let u=s+a>>1;(e.matches[u]??0)<o?s=u+1:a=u}for(let u=s;u<e.matches.length;u++){let c=e.matches[u];if(c>=i)break;let d=rt(t,c),f=c-(t[d]??0),p=n.get(d)??[],m=u===e.current?" find-current":"";p.push({start:f,end:f+e.query.length,className:`find-match${m}`}),n.set(d,p)}}function If(t,e,r){let n=r>0?r:8,o=Math.floor(Math.max(0,t)/n),i=Math.ceil((e>0?e:1200)/n);return{from:Math.max(0,o-200),to:o+i+200,width:n}}var fr=4;function Pf(t,e){let r=0,n=0;for(;n<t.length&&!(r>=e.from&&r%fr===0);n++){let s=t.charCodeAt(n);if(s===9)r+=fr-r%fr;else if(s>=32&&s<=126)r++;else return null}let o=r,i=n;for(;i<t.length&&r<e.to;i++)r+=t.charCodeAt(i)===9?fr-r%fr:1;return{from:n,to:i,column:o}}function Nf(t,e){var r;for(let n=e.from;n<e.to;n++)if((((r=t[n])==null?void 0:r.length)??0)>Io)return!0;return!1}function Lf(t){let{lines:e,window:r,columns:n}=t,o=t.tokens.tokens(e,r.from,r.to,t.highlighter),i=Tf(e,t.diagnostics,r);$f(t.starts,t.find,r,i);let s=[],a=[];for(let u=r.from;u<r.to;u++){let c=`top: ${u*Ht}px`,d=e[u]??"",f=d.length>Io?Pf(d,n):null,{from:p,to:m,column:b}=f??{from:0,to:d.length,column:0},E=Ff(d,o[u-r.from]??[],i.get(u)??[],p,m),C=b?`${c}; margin-left: ${b*n.width}px`:c;s.push(A`<div class="number" style=${c}>${u+1}</div>`),a.push(A`<div class="line" style=${C}
				>${E.map(x=>x.className?A`<span class=${x.className}>${x.text}</span>`:x.text)}</div
			>`)}return{numbers:s,lines:a}}var Of=64,Rf=class{constructor(t){g(this,"host");g(this,"charWidth",0);g(this,"observer");g(this,"observed",null);g(this,"connected",!1);this.host=t,t.addController(this)}columns(t){return If((t==null?void 0:t.scrollLeft)??0,(t==null?void 0:t.clientWidth)??0,this.charWidth)}hostConnected(){var t;this.connected=!0,(t=this.host.ownerDocument.fonts)==null||t.ready.then(()=>{this.connected&&this.refresh()})}hostDisconnected(){var t;this.connected=!1,(t=this.observer)==null||t.disconnect(),this.observer=void 0,this.observed=null}hostUpdated(){this.observe(),!this.charWidth&&this.measure()&&this.host.requestUpdate()}refresh(){this.measure(),this.host.requestUpdate()}measure(){var e;let t=(((e=this.host.renderRoot.querySelector(".measure"))==null?void 0:e.getBoundingClientRect().width)??0)/Of;return!(t>0)||t===this.charWidth?!1:(this.charWidth=t,!0)}observe(){var e,r;let t=this.host.renderRoot.querySelector(".view");!t||t===this.observed||(this.observer??(this.observer=this.makeObserver()),this.observed&&((e=this.observer)==null||e.unobserve(this.observed)),this.observed=t,(r=this.observer)==null||r.observe(t))}makeObserver(){var e;let t=(e=this.host.ownerDocument.defaultView)==null?void 0:e.ResizeObserver;return t?new t(()=>{this.connected&&this.refresh()}):void 0}},Vf=`/* The code window: a toolbar row, an optional find row, and the gutter beside a textarea that
   sits over the drawn lines. The textarea's text is transparent: what shows is the overlay, line
   for line on the same metrics. Hosts may set --office-vba-* colours. */
:host {
	--_line: 19px;
	--_pad: 4px;
	--_mono: ui-monospace, 'Cascadia Mono', Consolas, 'Courier New', monospace;
	--_keyword: var(--office-vba-keyword, light-dark(#00007f, #6cb0f5));
	--_type: var(--office-vba-type, light-dark(#00607f, #4ec9b0));
	--_comment: var(--office-vba-comment, light-dark(#007a00, #74b45f));
	--_string: var(--office-vba-string, light-dark(#a31515, #e3a27f));
	--_number: var(--office-vba-number, light-dark(#09644c, #b5cea8));
	--_directive: var(--office-vba-directive, light-dark(#7a1fa2, #d19ae0));
	--_header: var(--office-vba-header, var(--office-muted-foreground));
	--_invalid: var(--office-vba-invalid, var(--office-danger));
	display: flex;
	flex-direction: column;
	min-height: 0;
	min-width: 0;
	background: var(--office-background);
	color: var(--office-foreground);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
:host([hidden]) {
	display: none !important;
}
.bar,
.find {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.object,
.procedure {
	min-width: 10rem;
	max-width: 100%;
	min-height: var(--office-control-height);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
.position {
	margin-inline-start: auto;
	color: var(--office-foreground);
	font-variant-numeric: tabular-nums;
}
.read-only {
	padding: 0 var(--office-space-2);
	border-radius: var(--office-radius);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
}
.find label {
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-2);
}
.find label.check {
	gap: var(--office-space-1);
}
.find input[type='text'] {
	width: 12rem;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
.find button {
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
	cursor: pointer;
}
.find button:hover:not(:disabled) {
	background: var(--office-selected);
}
.find button:disabled {
	color: var(--office-muted-foreground);
	cursor: default;
}
.find-status {
	color: var(--office-foreground);
}
.find-close {
	margin-inline-start: auto;
	min-width: var(--office-control-height);
}
.procedure:focus-visible,
.find input:focus-visible,
.find button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.view {
	position: relative;
	display: flex;
	flex: 1 1 auto;
	min-height: 0;
	font: 13px / var(--_line) var(--_mono);
	font-variant-ligatures: none;
	tab-size: 4;
}
.gutter {
	position: relative;
	flex: none;
	width: 4.5em;
	overflow: hidden;
	border-inline-end: var(--office-border-width) solid var(--office-border);
	background: var(--office-background);
	color: var(--office-muted-foreground);
	text-align: end;
	user-select: none;
}
.gutter-layer,
.layer {
	position: absolute;
	inset: 0;
	padding-top: var(--_pad);
	will-change: transform;
}
.number,
.line {
	position: absolute;
	height: var(--_line);
	white-space: pre;
}
.number {
	inset-inline: 0;
	margin-top: var(--_pad);
	padding-inline-end: var(--office-space-2);
}
.line {
	left: 0;
	margin-top: var(--_pad);
	padding-left: var(--office-space-2);
}
.code {
	position: relative;
	flex: 1 1 auto;
	min-width: 0;
}
.overlay {
	position: absolute;
	inset: 0;
	overflow: hidden;
	pointer-events: none;
}
.layer {
	padding-top: 0;
}
textarea {
	position: absolute;
	inset: 0;
	box-sizing: border-box;
	width: 100%;
	height: 100%;
	margin: 0;
	padding: var(--_pad) var(--office-space-2);
	border: 0;
	outline: none;
	resize: none;
	overflow: auto;
	background: transparent;
	color: transparent;
	caret-color: var(--office-foreground);
	font: inherit;
	font-variant-ligatures: none;
	white-space: pre;
	tab-size: 4;
}
.code:focus-within {
	box-shadow: inset 0 0 0 var(--office-focus-width) var(--office-ring);
}
textarea::selection {
	background: color-mix(in srgb, var(--office-accent) 30%, transparent);
	color: transparent;
}
.t-keyword {
	color: var(--_keyword);
}
.t-type {
	color: var(--_type);
}
.t-comment {
	color: var(--_comment);
}
.t-string,
.t-date {
	color: var(--_string);
}
.t-number {
	color: var(--_number);
}
.t-directive {
	color: var(--_directive);
}
.t-header {
	color: var(--_header);
}
.t-invalid {
	color: var(--_invalid);
}
.sq-error,
.sq-warning,
.sq-info {
	text-decoration: underline wavy;
	text-decoration-skip-ink: none;
	text-underline-offset: 3px;
}
.sq-error {
	text-decoration-color: var(--office-danger);
}
.sq-warning {
	text-decoration-color: var(--office-warning);
}
.sq-info {
	text-decoration-color: var(--office-accent);
}
.find-match {
	background: color-mix(in srgb, var(--office-warning) 30%, transparent);
	border-radius: 2px;
}
.find-match.find-current {
	outline: 1px solid var(--office-warning);
}
.sr-only {
	position: absolute;
	width: 1px;
	height: 1px;
	margin: 0;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}
/* One run of 64 digits in the code font: its width gives the column width long lines use. */
.measure {
	position: absolute;
	visibility: hidden;
	white-space: pre;
	font: inherit;
}
@media (pointer: coarse) {
	.object,
	.procedure,
	.find input[type='text'],
	.find button {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	/* System colours replace the highlighting: show the textarea's own text, hide the overlay. */
	.overlay {
		display: none;
	}
	textarea {
		color: CanvasText;
		caret-color: CanvasText;
	}
	.code:focus-within {
		box-shadow: none;
		outline: 2px solid Highlight;
	}
	.gutter,
	.bar,
	.find {
		border-color: CanvasText;
	}
	.find button:disabled {
		color: GrayText;
	}
}
`,Ur=64,jf=class{constructor(){g(this,"text","");g(this,"lines",[""]);g(this,"starts",[0]);g(this,"crlf",!1);g(this,"source","")}load(t){if(t===this.source)return!1;let e=String(t??""),r=e.replace(/\r\n?/g,`
`);return this.crlf=e.includes(`\r
`),this.source=e,r===this.text?!1:(this.text=r,this.lines=hf(r),this.starts=lf(r),!0)}get value(){return this.source??(this.source=this.crlf?this.text.replace(/\n/g,`\r
`):this.text),this.source}apply(t,e){let{at:r,removed:n,inserted:o}=t,i=rt(this.starts,r),s=rt(this.starts,r+n.length),a=this.starts[i]??0,u=this.starts[s+1];this.text=e??this.text.slice(0,r)+o+this.text.slice(r+n.length);let c=o.length-n.length,d=u===void 0?this.text.length:u+c-1,f=this.text.slice(a,d).split(`
`);if(f.length===s-i+1){let p=a;for(let m=0;m<f.length;m++){let b=f[m];this.lines[i+m]=b,this.starts[i+m]=p,p+=b.length+1}if(c)for(let m=s+1;m<this.starts.length;m++)this.starts[m]=this.starts[m]+c}else{let p=[],m=a;for(let E of f)p.push(m),m+=E.length+1;this.lines=this.lines.slice(0,i).concat(f,this.lines.slice(s+1));let b=this.starts.slice(s+1);for(let E=0;E<b.length;E++)b[E]=b[E]+c;this.starts=this.starts.slice(0,i).concat(p,b)}this.source=null}};function Ci(t,e,r,n){let o=e.length-t.length,i=Math.max(0,Math.min(r[0],n[0],t.length,e.length)),s=Math.min(e.length,Math.max(r[1]+o,n[1],i)),a=s-o;for(a>=i&&a<=t.length&&t.slice(Math.max(0,i-Ur),i)===e.slice(Math.max(0,i-Ur),i)&&t.slice(a,a+Ur)===e.slice(s,s+Ur)||(i=0,s=e.length,a=t.length);i<a&&i<s&&t.charCodeAt(i)===e.charCodeAt(i);)i++;for(;a>i&&s>i&&t.charCodeAt(a-1)===e.charCodeAt(s-1);)a--,s--;return i===a&&i===s?null:{at:i,removed:t.slice(i,a),inserted:e.slice(i,s),before:r,after:n}}var Uf=class{constructor(t=100,e=()=>Date.now()){g(this,"depth");g(this,"now");g(this,"done",[]);g(this,"undone",[]);g(this,"lastTime",0);g(this,"sealed",!0);this.depth=t,this.now=e}get canUndo(){return this.done.length>0}get canRedo(){return this.undone.length>0}push(t,e=!1){this.undone.length=0;let r=this.now(),n=this.done.at(-1);e&&!this.sealed&&n&&r-this.lastTime<1e3&&_f(n,t)?this.done[this.done.length-1]={at:n.at,removed:n.removed,inserted:n.inserted+t.inserted,before:n.before,after:t.after}:(this.done.push(t),this.done.length>this.depth&&this.done.shift()),this.lastTime=r,this.sealed=!e||/\n/.test(t.inserted)}seal(){this.sealed=!0}undo(){let t=this.done.pop()??null;return t&&this.undone.push(t),this.sealed=!0,t}redo(){let t=this.undone.pop()??null;return t&&this.done.push(t),this.sealed=!0,t}clear(){this.done.length=0,this.undone.length=0,this.sealed=!0}};function _f(t,e){return!t.removed&&!e.removed&&e.at===t.at+t.inserted.length&&!/\n/.test(t.inserted)}var Wf="office-vba-code-change";function zf(t){return t.length===1||t.length===2&&(t.codePointAt(0)??0)>65535}var Hf=class{constructor(t){g(this,"host");g(this,"buffer",new jf);g(this,"history",new Uf);g(this,"composing",null);this.host=t}reset(){this.history.clear(),this.composing=null}replace(t,e,r,n){let o=this.host.area;if(!o||this.host.readOnly)return;let i=this.buffer.text.slice(t,e);if(!i&&!r)return;let s={at:t,removed:i,inserted:r,before:[o.selectionStart,o.selectionEnd],after:n??[t+r.length,t+r.length]};this.write(s),this.history.push(s,!1),this.host.changed()}undo(){this.travel(this.history.undo(),!0)}redo(){this.travel(this.history.redo(),!1)}travel(t,e){!t||!this.host.area||this.host.readOnly||(this.write({at:t.at,removed:e?t.inserted:t.removed,inserted:e?t.removed:t.inserted,before:t.after,after:e?t.before:t.after}),this.host.changed())}write(t){let e=this.host.area;if(!e)return;let r=e.scrollTop;e.setRangeText(t.inserted,t.at,t.at+t.removed.length),e.scrollTop=r,e.setSelectionRange(t.after[0],t.after[1]),this.buffer.apply(t),this.composing&&(this.composing={text:this.buffer.text,before:t.after})}input(t,e){let r=this.take(e);return r?(this.composing||this.history.push(r,t.inputType==="insertText"&&zf(r.inserted)),this.host.changed(),!0):!1}compose(t,e){let r=this.host.area;if(!r)return;if(t.type==="compositionstart"){this.history.seal(),this.composing={text:this.buffer.text,before:[r.selectionStart,r.selectionEnd]};return}let n=this.composing;if(this.composing=null,!n)return;this.take(e)&&this.host.changed();let o=[r.selectionStart,r.selectionEnd],i=Ci(n.text,this.buffer.text,n.before,o);i&&this.history.push(i,!1)}take(t){let e=this.host.area;if(!e)return null;let r=e.value,n=[e.selectionStart,e.selectionEnd],o=Ci(this.buffer.text,r,t,n);return o&&this.buffer.apply(o,r),o}};function qf(t){let{on:e}=t,r=`translate(${-t.scrollLeft}px, ${-t.scrollTop}px)`;return A`<div class="view"
		><div class="gutter" aria-hidden="true"
			><div class="gutter-layer" style="transform: translateY(${-t.scrollTop}px)"
				>${t.numbers}</div
			></div
		><div class="code"
			><div class="overlay" aria-hidden="true"
				><span class="measure">${"0".repeat(64)}</span
				><div class="layer" style="transform: ${r}">${t.lines}</div></div
			><textarea
				wrap="off"
				spellcheck="false"
				autocapitalize="off"
				autocomplete="off"
				aria-label=${t.label}
				aria-describedby="hint"
				?readonly=${t.readOnly}
				@input=${e.input}
				@beforeinput=${e.beforeInput}
				@compositionstart=${e.compose}
				@compositionend=${e.compose}
				@keydown=${e.keydown}
				@scroll=${e.scroll}
				@keyup=${e.moved}
				@pointerup=${()=>{e.seal(),e.moved()}}
				@blur=${e.seal}
			></textarea></div
	></div>`}var _r,Kf=(_r=class extends Rr{constructor(){super();g(this,"session",new Hf(this));g(this,"tokens",new Df);g(this,"keys",new yf(this));g(this,"finder",new vf(this));g(this,"window",{from:0,to:0});g(this,"columns",{from:0,to:0,width:8});g(this,"measure",new Rf(this));g(this,"selection",[0,0]);g(this,"last",{inputMs:0,highlightMs:0,highlightLines:0});this.readOnly=!1,this.label="",this.highlighter=null,this.diagnostics=[],this.procedures=[],this.locale="",this.strings=null,this.find=mf}get value(){return this.buffer.value}set value(e){if(!this.buffer.load(e))return;this.session.reset(),this.selection=[0,0];let r=this.area;r&&(r.value=this.buffer.text,r.setSelectionRange(0,0),r.scrollTop=0,r.scrollLeft=0),this.find.open&&(this.find=Cn(this.find,this.buffer.text,0)),this.requestUpdate()}get metrics(){return{...this.last}}get canUndo(){return this.session.history.canUndo}get canRedo(){return this.session.history.canRedo}get buffer(){return this.session.buffer}get caret(){var e;return On(this.buffer.starts,((e=this.area)==null?void 0:e.selectionStart)??this.selection[0])}get currentProcedure(){return pi(this.procedures,this.caret.line)}get t(){return Vt(nt(this.locale,this.strings))}get area(){return this.renderRoot.querySelector("textarea")}get code(){return this.buffer.text}get offsets(){return this.buffer.starts}focusCode(){var e;(e=this.area)==null||e.focus()}reveal(e,r=1,n=0){let o=this.area;if(!o)return;let i=df(this.buffer.starts,this.buffer.text,e,r),s=Math.min(i+Math.max(0,n),this.buffer.text.length);o.focus(),o.setSelectionRange(i,s),this.selection=[i,s],this.scrollToLine(Math.max(0,Math.trunc(e)-1)),this.session.history.seal(),this.requestUpdate()}scrollToLine(e){let r=this.area;if(!r)return;let n=e*Ht,o=r.clientHeight||Ht*20;(n<r.scrollTop||n+Ht>r.scrollTop+o)&&(r.scrollTop=Math.max(0,n-Math.floor(o/3))),this.onScroll()}replace(e,r,n,o){this.session.replace(e,r,n,o)}undo(){this.session.undo()}redo(){this.session.redo()}changed(){let e=performance.now(),r=this.area;this.selection=[(r==null?void 0:r.selectionStart)??0,(r==null?void 0:r.selectionEnd)??0],this.find.open?this.find=Cn(this.find,this.buffer.text,this.selection[0]):this.requestUpdate(),this.last.inputMs=performance.now()-e;let n=this;this.fire(Wf,{get source(){return n.value}})}noteSelection(){let e=this.area;e&&(this.selection=[e.selectionStart,e.selectionEnd])}onScroll(){let e=this.area;if(!e)return;let r=this.renderRoot.querySelector(".layer"),n=this.renderRoot.querySelector(".gutter-layer");r&&(r.style.transform=`translate(${-e.scrollLeft}px, ${-e.scrollTop}px)`),n&&(n.style.transform=`translateY(${-e.scrollTop}px)`);let o=bi(e.scrollTop,e.clientHeight,this.buffer.lines.length),i=this.measure.columns(e),s=Math.abs(i.from-this.columns.from)>100&&Nf(this.buffer.lines,this.window);(o.from<this.window.from||o.to>this.window.to||s)&&this.requestUpdate()}openFind(e){this.finder.open(e)}findStep(e){this.finder.step(e)}get anchor(){return this.selection[0]}select(e,r){let n=this.area;n&&(n.setSelectionRange(e,r),this.selection=[e,r],this.scrollToLine(On(this.buffer.starts,e).line-1))}firstUpdated(){let e=this.area;e&&(e.value=this.buffer.text,e.setSelectionRange(0,0),e.scrollTop=0)}willUpdate(e){e.has("highlighter")&&this.tokens.reset()}render(){let e=this.t,r=this.area,{lines:n,starts:o}=this.buffer;this.window=bi((r==null?void 0:r.scrollTop)??0,(r==null?void 0:r.clientHeight)??0,n.length),this.columns=this.measure.columns(r);let i=Lf({lines:n,starts:o,window:this.window,columns:this.columns,tokens:this.tokens,highlighter:this.highlighter,diagnostics:this.diagnostics,find:this.find});this.last.highlightMs=this.tokens.lastMs,this.last.highlightLines=this.tokens.lastLines;let s=On(o,(r==null?void 0:r.selectionStart)??this.selection[0]);return A`${cf({procedures:this.procedures,current:pi(this.procedures,s.line),caret:s,readOnly:this.readOnly,t:e,reveal:a=>this.reveal(a)})}${Cf(this.find,e,this.readOnly,this.finder.actions)}${qf({numbers:i.numbers,lines:i.lines,scrollTop:(r==null?void 0:r.scrollTop)??0,scrollLeft:(r==null?void 0:r.scrollLeft)??0,label:this.label?e("codePane",{module:this.label}):e("editorTitle"),readOnly:this.readOnly,on:{input:a=>this.session.input(a,this.selection),beforeInput:a=>this.keys.beforeInput(a),compose:a=>this.session.compose(a,this.selection),keydown:a=>this.keys.keydown(a),scroll:()=>this.onScroll(),moved:()=>this.requestUpdate(),seal:()=>this.session.history.seal()}})}<p id="hint" class="sr-only">${e("codeHint")}</p>`}},g(_r,"styles",ar(Vf)),g(_r,"properties",{readOnly:{attribute:"read-only",...hn},label:{type:String},highlighter:{attribute:!1},diagnostics:{attribute:!1},procedures:{attribute:!1},locale:{type:String},strings:{attribute:!1},find:{state:!0}}),_r),Ha=Rt("office-ui-vba-code-pane",()=>Kf),Gf={run:Q`<path class="fill" d="M6 4l10 6-10 6z"></path>`,reset:Q`<rect class="fill" x="5" y="5" width="10" height="10" rx="1"></rect>`,module:Q`<path d="M5 3h7l3 3v11H5z M12 3v3h3 M7.5 9.5h5 M7.5 12h5 M7.5 14.5h3"></path>`,class:Q`<path d="M5 3h7l3 3v11H5z M12 3v3h3"></path><circle cx="10" cy="12" r="2.5"></circle>`,document:Q`<path d="M3 4h14v12H3z M3 8h14 M8 8v8"></path>`,form:Q`<path d="M3 4h14v12H3z M3 7h14 M6 10h8v2H6z"></path>`,folder:Q`<path d="M2.5 5.5h5l1.5 1.5h8.5v8.5h-15z"></path>`,project:Q`<path d="M3 3h6v6H3z M11 11h6v6h-6z M6 9v5h5"></path>`,find:Q`<circle cx="8.5" cy="8.5" r="4.5"></circle><path d="M12 12l5 5"></path>`,undo:Q`<path d="M7 5L3 9l4 4 M3 9h9a4 4 0 010 8H9"></path>`,redo:Q`<path d="M13 5l4 4-4 4 M17 9H8a4 4 0 000 8h3"></path>`,remove:Q`<path d="M4 6h12 M8 6V4h4v2 M6 6l1 11h6l1-11"></path>`,explorer:Q`<path d="M3 4h4v4H3z M9 6h8 M5 8v8h4 M9 12h8 M9 16h8"></path>`,close:Q`<path d="M5 5l10 10 M15 5L5 15"></path>`,collapse:Q`<path d="M5 8l5 5 5-5"></path>`,expand:Q`<path d="M5 12l5-5 5 5"></path>`};function ir(t,e="glyph"){return A`<svg class=${e} viewBox="0 0 20 20" aria-hidden="true">${Gf[t]}</svg>`}function Yf(t){return ir(t==="standard"?"module":t,`glyph kind-${t}`)}var Jf={critical:Q`<circle class="disc" cx="16" cy="16" r="14"></circle><path class="mark" d="M11 11l10 10 M21 11L11 21"></path>`,question:Q`<circle class="disc" cx="16" cy="16" r="14"></circle><path class="mark" d="M12 12.5a4 4 0 117 2.6c-1.6 1.4-3 2-3 4.4"></path><circle class="dot" cx="16" cy="23.5" r="1.6"></circle>`,exclamation:Q`<path class="disc" d="M16 3l14 25H2z"></path><path class="mark" d="M16 11v9"></path><circle class="dot" cx="16" cy="24" r="1.6"></circle>`,information:Q`<circle class="disc" cx="16" cy="16" r="14"></circle><circle class="dot" cx="16" cy="9.5" r="1.8"></circle><path class="mark" d="M16 14v10"></path>`};function Xf(t,e){return A`<svg class="msgbox-icon icon-${t}" viewBox="0 0 32 32" role="img" aria-label=${e}>${Jf[t]}</svg>`}var vi=200,Ei=1024,Zf=t=>t.length>Ei?`${t.slice(0,Ei)}…`:t,Qf=class{constructor(t){g(this,"root");g(this,"kept",[]);g(this,"recalled",[]);g(this,"recall",-1);this.root=t}get lines(){return this.kept.map(t=>t.text)}get log(){var t;return((t=this.root())==null?void 0:t.querySelector(".immediate-log"))??null}append(t,e=!1){var s;let r=String(t).replace(/\r\n?/g,`
`).split(`
`);r.length>1&&r.at(-1)===""&&r.pop();let n=r.slice(-vi).map(a=>({text:Zf(a),echo:e}));this.kept.push(...n);let o=Math.max(0,this.kept.length-vi);this.kept.splice(0,o);let i=this.log;if(i){if(i.childElementCount!==this.kept.length-n.length+o)return this.sync();for(let a=0;a<o;a++)(s=i.firstElementChild)==null||s.remove();i.append(...n.map(a=>this.node(a))),i.scrollTop=i.scrollHeight}}clear(){var t;this.kept=[],(t=this.log)==null||t.replaceChildren()}sync(){let t=this.log;!t||t.childElementCount===this.kept.length||(t.replaceChildren(...this.kept.map(e=>this.node(e))),t.scrollTop=t.scrollHeight)}node(t){let e=document.createElement("div");return e.className=t.echo?"line echo":"line",e.textContent=t.text,e}onKey(t,e){let r=t.target;if(!t.isComposing){if(t.key==="Enter"){t.preventDefault();let n=r.value;if(!n.trim()||r.readOnly)return;this.recalled.push(n),this.recall=-1,r.value="",this.append(n,!0),e(n)}else if((t.key==="ArrowUp"||t.key==="ArrowDown")&&this.recalled.length){t.preventDefault();let n=this.recalled.length-1;t.key==="ArrowUp"?this.recall=this.recall<0?n:Math.max(0,this.recall-1):this.recall=this.recall<0||this.recall>=n?-1:this.recall+1,r.value=this.recall<0?"":this.recalled[this.recall]??""}}}};function ep(t,e,r){return A`<div
			class="immediate-log"
			role="log"
			aria-live="polite"
			aria-labelledby="tab-immediate"
			tabindex="0"
		></div
		><div class="immediate-input"
			><span class="prompt" aria-hidden="true">&gt;</span
			><input
				type="text"
				autocomplete="off"
				spellcheck="false"
				aria-label=${t("immediateInput")}
				aria-describedby=${e?"immediate-reason":P}
				placeholder=${e?P:t("immediatePlaceholder")}
				?readonly=${!!e}
				aria-disabled=${e?"true":P}
				@keydown=${r}
			/>${e?A`<span id="immediate-reason" class="reason">${e}</span>`:P}</div
		>`}function Ne(t,e,r,n,o){return A`<button
		type="button"
		class=${o.text?"tool with-text":"tool"}
		data-tool=${o.id}
		aria-label=${o.text?P:e}
		aria-pressed=${o.pressed===void 0?P:String(o.pressed)}
		title=${o.title??e}
		tabindex="-1"
		?disabled=${!r}
		@click=${n}
		>${ir(t,`glyph tool-${t}`)}${o.text?A`<span>${e}</span>`:P}</button
	>`}function tp(t,e,r){var i,s,a;let n=t.editable&&!!t.module&&t.module.kind!=="document",o=((i=t.module)==null?void 0:i.kind)==="document"?e("cannotRemoveDocument"):e("removeModule",{module:((s=t.module)==null?void 0:s.name)??""});return A`<div class="toolbar" role="toolbar" aria-label=${e("toolbar")}
		>${Ne("explorer",e("showExplorer"),!0,r.toggleExplorer,{id:"explorer",pressed:t.explorerOpen})}<span class="separator" role="separator" aria-orientation="vertical"></span>${Ne("module",`${e("insert")}: ${e("insertModule")}`,t.editable,()=>r.insert("standard"),{id:"insert-module"})}${Ne("class",`${e("insert")}: ${e("insertClassModule")}`,t.editable,()=>r.insert("class"),{id:"insert-class"})}${Ne("remove",e("removeModule",{module:((a=t.module)==null?void 0:a.name)??""}),n,r.remove,{id:"remove",title:o})}<span class="separator" role="separator" aria-orientation="vertical"></span
		>${Ne("undo",e("undo"),t.editable&&t.canUndo,r.undo,{id:"undo"})}${Ne("redo",e("redo"),t.editable&&t.canRedo,r.redo,{id:"redo"})}${Ne("find",e("find"),t.hasCode,()=>r.find(!1),{id:"find"})}${Ne("find",e("replace"),t.hasCode&&t.editable,()=>r.find(!0),{id:"replace",text:!0})}<span class="separator" role="separator" aria-orientation="vertical"></span>${Ne("run",e("runSub"),t.hasCode&&!t.running,r.run,{id:"run",text:!0,title:e("runShortcut")})}${Ne("reset",e("reset"),t.running,r.reset,{id:"reset"})}${t.running?A`<span class="running" role="status">${e("running")}</span>`:P}</div
	>`}var rp={standard:"kindStandard",class:"kindClass",document:"kindDocument",form:"kindForm"};function np(t,e,r){let{module:n}=t;return A`<section class="properties" aria-labelledby="properties-title"
		><h3 id="properties-title">${e("properties",{module:n.name})}</h3
		><div class="property"
			><label for="module-name">${e("nameProperty")}</label
			><input
				id="module-name"
				type="text"
				autocomplete="off"
				spellcheck="false"
				maxlength="31"
				?readonly=${!t.editable||n.kind==="document"}
				aria-invalid=${t.error?"true":"false"}
				aria-describedby=${t.error?"module-name-error":P}
				.value=${et(t.draft)}
				@input=${o=>r.input(o.target.value)}
				@change=${()=>r.commit()}
				@keydown=${o=>{o.key==="Enter"?(o.preventDefault(),r.commit()):o.key==="Escape"&&t.draft!==n.name&&(o.preventDefault(),o.stopPropagation(),r.revert())}} /></div
		>${t.error?A`<p id="module-name-error" class="error" role="alert">${t.error}</p>`:P}<p
			class="kind"
			>${e(rp[n.kind]??"kindStandard")}</p
		></section
	>`}function op(t,e,r){var i;let{module:n}=t,o=((i=t.project)==null?void 0:i.name)??"";return A`<div class="side" id="side" ?hidden=${!t.open}
		><section class="explorer" aria-labelledby="explorer-title"
			><h3 id="explorer-title">${e("projectExplorer",{project:o})}</h3
			><office-ui-vba-project-tree
				.project=${t.project}
				.selected=${t.selected}
				.locale=${t.locale}
				.strings=${t.strings}
				@office-vba-module-select=${s=>r.select(s.detail.module)}
				@office-vba-module-open=${s=>r.open(s.detail.module)}
			></office-ui-vba-project-tree></section
		>${n?np({module:n,draft:t.draft??n.name,error:t.error,editable:t.editable},e,r):P}</div
	>`}var qa={error:"severityError",warning:"severityWarning",info:"severityInfo"},ip=(t,e)=>`${t.module.name}: ${e("problemAt",{line:t.line,column:t.column})}`,xi=200,sp=(t,e)=>e(qa[t]??"severityError");function ap(t,e,r){if(!t.length)return A`<p class="empty">${e("noProblems")}</p>`;let n=t.length-xi;return A`<ul class="problems"
		>${t.slice(0,xi).map(o=>A`<li
					><button
						type="button"
						class=${`problem ${Object.hasOwn(qa,o.severity)?o.severity:"error"}`}
						@click=${()=>r(o)}
						><span class="severity">${sp(o.severity,e)}</span
						><span class="where">${ip(o,e)}</span
						><span class="message">${o.message}</span></button
					></li
				>`)}${n>0?A`<li class="more">${e("moreProblems",{count:n})}</li>`:""}</ul
	>`}function up(t,e,r){let n=t.problems.filter(s=>s.severity==="error").length,o=(s,a)=>A`<button
			type="button"
			role="tab"
			id=${`tab-${s}`}
			aria-selected=${String(t.tab===s)}
			aria-controls=${`panel-${s}`}
			tabindex=${t.tab===s?"0":"-1"}
			@click=${()=>r.select(s)}
			>${a}</button
		>`,i=s=>t.open&&t.tab===s;return A`<div class=${t.open?"bottom":"bottom closed"} id="bottom"
		><div class="tab-row"
			><div class="tabs" role="tablist"
				>${o("immediate",e("immediate"))}${o("errors",n?`${e("errorList")} (${n})`:e("errorList"))}</div
			><button type="button" class="clear" ?hidden=${!i("immediate")} @click=${r.clear}
				>${e("clearImmediate")}</button
			><button
				type="button"
				class="collapse"
				aria-expanded=${String(t.open)}
				aria-controls="panel-immediate panel-errors"
				aria-label=${t.open?e("hidePanel"):e("showPanel")}
				title=${t.open?e("hidePanel"):e("showPanel")}
				@click=${r.toggle}
				>${ir(t.open?"collapse":"expand")}</button
			></div
		><div
			id="panel-immediate"
			class="immediate"
			role="tabpanel"
			aria-labelledby="tab-immediate"
			?hidden=${!i("immediate")}
			>${ep(e,t.immediateReason,r.immediateKey)}</div
		><div id="panel-errors" role="tabpanel" aria-labelledby="tab-errors" ?hidden=${!i("errors")}
			>${ap(t.problems,e,r.open)}</div
		></div
	>`}var cp=new Set(`Call Case Close Const Declare DefBool DefByte DefCur DefDate DefDbl DefDec DefInt DefLng
	DefLngLng DefLngPtr DefObj DefSng DefStr DefVar Dim Do Else ElseIf End EndIf Enum Erase Event Exit
	For Friend Function Get Global GoSub GoTo If Implements Input Let Lock Loop LSet Next On Open
	Option Print Private Public Put RaiseEvent ReDim Resume Return RSet Seek Select Set Static Stop
	Sub Type Unlock Wend While With Write Any As ByRef ByVal Each In New Shared Until WithEvents
	Optional ParamArray Preserve Spc Tab Then To AddressOf And Eqv Imp Is Like Mod Not Or TypeOf Xor
	Array Circle InputB LBound Scale UBound Boolean Byte Currency Date Decimal Double Integer Long
	LongLong LongPtr Single String Variant True False Nothing Empty Null Abs CBool CByte CCur CDate
	CDbl CDec CInt CLng CLngLng CLngPtr CSng CStr CVar CVErr Debug DoEvents Fix Int Len LenB Me PSet
	Sgn Attribute CDecl LineInput Rem`.toLowerCase().split(/\s+/));function Ka(t){return cp.has(t.toLowerCase())}var Ga=new RegExp("^\\p{L}[\\p{L}\\p{Nd}_]*$","u");function Ya(t){return t.length<=255&&Ga.test(t)&&!Ka(t)}function lp(t,e=""){return t.length<=31&&Ga.test(t)&&!Ka(t)&&t.toLowerCase()!==e.toLowerCase()}function dp(t){return t===""||new RegExp("^\\p{L}$","u").test(t)}var Ve=t=>t.toLocaleLowerCase();function hp(t){let e=new Intl.Collator(void 0,{sensitivity:"base",numeric:!0});return[...t].sort((r,n)=>e.compare(r.name,n.name)||e.compare(r.qualifiedName,n.qualifiedName))}function un(t,e){let r=Ve(t.name);return e.some(n=>n!==t&&Ve(n.name)===r)?t.qualifiedName:t.name}function Bi(t,e){let r=Ve(e.trim());return r?t.filter(n=>Ve(n.name).startsWith(r)||Ve(n.qualifiedName).startsWith(r)):t}function vo(t,e,r=null){let n=Ve(e.trim());return n?r&&t.includes(r)&&(Ve(r.name)===n||Ve(r.qualifiedName)===n)?r:t.find(o=>Ve(o.qualifiedName)===n)??t.find(o=>Ve(o.name)===n)??null:null}var Rn={enabled:!0},st=t=>t?{enabled:!1,reason:t}:{enabled:!1};function wi(t,e,r,n=null){let o=vo(t.macros,e,n),i=e.trim(),s=t.disabledReason??r("macrosDisabled"),a=t.editDisabledReason??t.disabledReason??r("macrosDisabled"),u=d=>t.canEdit?o?Rn:st():st(a),c;return t.canEdit?!i||o?c=st(o?r("createNeedsNewName"):void 0):Ya(i)?c=Rn:c=st(r("invalidMacroName")):c=st(a),{run:t.canRun?o?Rn:st():st(s),stepInto:st(r("stepIntoUnavailable")),edit:u(),create:c,delete:u(),options:u()}}function fp(t,e,r=!1){let n=e.filter(c=>!c.disabled);if(!n.length)return!1;let o=n[0].getRootNode(),i=n.indexOf(rr(o)),s=r?"ArrowDown":"ArrowRight",a=r?"ArrowUp":"ArrowLeft",u;return t.key===s?u=n[(i+1)%n.length]:t.key===a?u=n[(i-1+n.length)%n.length]:t.key==="Home"?u=n[0]:t.key==="End"&&(u=n.at(-1)),u?(t.preventDefault(),Ja(e,u),u.focus(),!0):!1}function Ja(t,e){let r=t.filter(o=>!o.disabled),n=e&&r.includes(e)?e:r[0];for(let o of t)o.tabIndex=o===n?0:-1}function pp(t,e){var r;return[t.querySelector("office-ui-vba-project-tree"),e,t.querySelector(".bottom"),t.querySelector(".toolbar"),(r=t.querySelector('slot[name="macro-trust"]'))==null?void 0:r.assignedElements().find(n=>n.localName==="office-ui-vba-trust-bar")].filter(n=>!!n&&!n.closest("[hidden]"))}function mp(t){var e,r,n;t&&(t.localName==="office-ui-vba-code-pane"?t.focusCode():t.localName==="office-ui-vba-project-tree"?(r=(e=t.shadowRoot)==null?void 0:e.querySelector('[tabindex="0"]'))==null||r.focus():t.localName==="office-ui-vba-trust-bar"?t.focusConsent():(n=t.querySelector('[tabindex="0"], button:not([disabled])'))==null||n.focus())}function gp(t,e){var o;let r=t.ownerDocument??document,n=rr(r);for(let[i,s]of[[".toolbar",".toolbar .tool"],[".tabs",'.tabs [role="tab"]']]){let a=t.querySelector(i);if(!a||!n||!ss(a,n))continue;let u=fp(e,[...t.querySelectorAll(s)]);return u&&i===".tabs"&&((o=rr(r))==null||o.click()),u}return!1}function bp(t,e){return t.findIndex(r=>!!r&&ss(r,e))}function Cp(t,e){if(t.key!=="Tab"||t.defaultPrevented)return;let r=bu(e);if(!r.length)return;let n=rr(e.getRootNode()),o=r[0],i=r.at(-1);t.shiftKey&&(n===o||n===e)?(t.preventDefault(),i.focus()):!t.shiftKey&&n===i&&(t.preventDefault(),o.focus())}function vp(t,e){for(let r of t.composedPath()){if(r===e)return!1;if(r instanceof Element&&(r.localName==="office-ui-message-dialog"||r.matches('dialog[open], [aria-modal="true"], [role="alertdialog"]')))return!0}return!1}var Ep=16,xp=64,Xa=(t,e,r)=>Math.round(Math.min(Math.max(t,e),Math.max(e,r)));function Bp(t,e){let r=e.shiftKey?xp:Ep,n=t.inverted?-r:r,o=t.orientation==="vertical"?{ArrowRight:n,ArrowLeft:-n}:{ArrowDown:n,ArrowUp:-n};if(e.key==="Home")return t.min;if(e.key==="End")return t.max;let i=o[e.key];return i===void 0?null:Xa(t.value+i,t.min,t.max)}function yi(t){let e=n=>{let o=Bp(t,n);o!==null&&(n.preventDefault(),t.change(o))},r=n=>{var c;if(n.button!==0)return;let o=n.currentTarget;n.preventDefault(),o.focus(),(c=o.setPointerCapture)==null||c.call(o,n.pointerId);let i=t.orientation==="vertical"?n.clientX:n.clientY,s=t.value,a=d=>{let f=t.orientation==="vertical"?d.clientX:d.clientY,p=t.inverted?i-f:f-i;t.change(Xa(s+p,t.min,t.max))},u=()=>{o.removeEventListener("pointermove",a),o.removeEventListener("pointerup",u),o.removeEventListener("pointercancel",u)};o.addEventListener("pointermove",a),o.addEventListener("pointerup",u),o.addEventListener("pointercancel",u)};return A`<div
		class=${`splitter ${t.orientation}`}
		role="separator"
		tabindex="0"
		aria-orientation=${t.orientation}
		aria-label=${t.label}
		aria-controls=${t.controls}
		aria-valuenow=${t.value}
		aria-valuemin=${t.min}
		aria-valuemax=${t.max}
		@keydown=${e}
		@pointerdown=${r}
	></div>`}var Za={min:160,max:640,initial:256},Qa={min:64,max:640,initial:144};function wp(t){let{t:e}=t,r=t.modules.some(n=>n.id===t.active);return A`${t.locked?A`<div class="notice" role="note"
					><strong>${e("lockedTitle")}</strong><p>${e("lockedMessage")}</p></div
				>`:r?P:A`<p class="notice" role="note">${e("noModule")}</p>`}${gu(t.modules,n=>n.id,n=>A`<office-ui-vba-code-pane
				data-module=${n.id}
				?hidden=${n.id!==t.active}
				?read-only=${!t.editable}
				label=${n.name}
				locale=${t.locale}
				.strings=${t.strings}
				.value=${n.source}
				.highlighter=${t.highlighter}
				.procedures=${n.procedures??[]}
				.diagnostics=${n.diagnostics??[]}
			></office-ui-vba-code-pane>`)}`}function yp(t){let{t:e}=t,r=`--_side: ${t.sideWidth}px; --_bottom: ${t.bottomHeight}px`;return A`<div
		class="window"
		role=${t.modal?"dialog":"region"}
		aria-modal=${t.modal?"true":P}
		aria-labelledby="title"
		style=${r}
		><header class="title"
			><h2 id="title">${t.title}</h2>${t.modal?A`<button
							type="button"
							class="close"
							aria-label=${e("close")}
							title=${e("close")}
							@click=${t.close}
							>${ir("close")}</button
						>`:P}</header
		>${t.toolbar}<slot name="macro-trust"></slot>${t.banner?A`<p class="banner" role="note">${t.banner}</p>`:P}<div class="body"
			>${t.side}${t.explorerOpen?yi({orientation:"vertical",value:t.sideWidth,...Za,label:e("resizeExplorer"),controls:"side",change:t.resizeSide}):P}<div class="panes" @office-vba-code-change=${t.codeChange}>${t.panes}</div></div
		>${t.bottomOpen?yi({orientation:"horizontal",value:t.bottomHeight,...Qa,label:e("resizeBottom"),controls:"bottom",inverted:!0,change:t.resizeBottom}):P}${t.bottom}</div
	>`}var kp=`/* The VBA editor window: title, toolbar, explorer and properties beside the code panes, the
   Immediate window and the error list below. The host sizes it; \`modal\` fills the viewport. */
:host {
	display: block;
	height: 100%;
	min-height: 24rem;
	container-type: inline-size;
	color: var(--office-foreground);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
:host([hidden]) {
	display: none !important;
}
:host([modal]) {
	position: fixed;
	inset: 0;
	z-index: calc(var(--office-z-popover) + 100);
	height: auto;
	padding: var(--office-space-4);
	background: var(--office-overlay);
}
.window {
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	height: 100%;
	min-height: 0;
	border: var(--office-border-width) solid var(--office-border);
	background: var(--office-background);
}
:host([modal]) .window {
	border-radius: var(--office-radius-lg);
	box-shadow: var(--office-shadow-lg);
	overflow: hidden;
}
.title {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-1) var(--office-space-3);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.title h2 {
	flex: 1 1 auto;
	margin: 0;
	overflow: hidden;
	font-size: var(--office-font-size);
	font-weight: 600;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.toolbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-0-5, 2px);
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
}
.separator {
	align-self: stretch;
	width: var(--office-border-width);
	margin: var(--office-space-1) var(--office-space-1);
	background: var(--office-border);
}
button {
	box-sizing: border-box;
	display: inline-flex;
	align-items: center;
	gap: var(--office-space-1);
	min-width: var(--office-control-height);
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	cursor: pointer;
	touch-action: manipulation;
}
button:hover:not(:disabled) {
	background: var(--office-surface);
}
button:disabled {
	color: var(--office-muted-foreground);
	cursor: default;
}
button[aria-pressed='true'] {
	background: var(--office-selected);
}
button:focus-visible,
[tabindex='0']:focus-visible,
input:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.glyph {
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.glyph .fill {
	fill: currentColor;
	stroke: none;
}
.tool-run {
	color: var(--office-vba-run, light-dark(#107c10, #6ccb5f));
}
.tool-reset {
	color: var(--office-accent-ink);
}
button:disabled .glyph {
	color: var(--office-muted-foreground);
}
.running {
	margin-inline-start: var(--office-space-2);
	color: var(--office-muted-foreground);
}
.banner {
	margin: 0;
	padding: var(--office-space-1-5) var(--office-space-3);
	border-bottom: var(--office-border-width) solid var(--office-notice-border);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
}
.body {
	display: flex;
	flex: 1 1 auto;
	min-height: 0;
}
.side {
	display: flex;
	flex: none;
	flex-direction: column;
	/* The splitter sets the width; the code keeps at least half the window (at 200% zoom too). */
	width: var(--_side, 16rem);
	max-width: 50%;
	min-height: 0;
}
.side[hidden] {
	display: none;
}
.explorer {
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-height: 0;
}
h3 {
	margin: 0;
	padding: var(--office-space-1) var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
	font-size: var(--office-font-size-sm);
	font-weight: 600;
}
office-ui-vba-project-tree {
	flex: 1 1 auto;
}
.properties {
	flex: none;
	border-top: var(--office-border-width) solid var(--office-border);
}
.property {
	display: grid;
	grid-template-columns: auto 1fr;
	align-items: center;
	gap: var(--office-space-2);
	padding: var(--office-space-2);
}
.property input {
	box-sizing: border-box;
	min-width: 0;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
.properties .error,
.properties .kind {
	margin: 0;
	padding: 0 var(--office-space-2) var(--office-space-2);
}
.properties .error {
	color: var(--office-danger);
}
.properties .kind {
	color: var(--office-muted-foreground);
}
.panes {
	position: relative;
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	min-width: 0;
	min-height: 0;
}
office-ui-vba-code-pane {
	flex: 1 1 auto;
}
.notice {
	margin: auto;
	padding: var(--office-space-4);
	max-width: 28rem;
	color: var(--office-muted-foreground);
	text-align: center;
}
.notice p {
	margin: var(--office-space-2) 0 0;
}
.bottom {
	display: flex;
	flex: none;
	flex-direction: column;
	height: var(--_bottom, 9rem);
	max-height: 45%;
	min-height: 0;
}
.bottom.closed {
	height: auto;
	border-top: var(--office-border-width) solid var(--office-border);
}
/* The splitters: a thin line with a wider grip, focusable and draggable. */
.splitter {
	position: relative;
	flex: none;
	background: var(--office-border);
	touch-action: none;
}
.splitter.vertical {
	width: var(--office-border-width);
	cursor: col-resize;
}
.splitter.horizontal {
	height: var(--office-border-width);
	cursor: row-resize;
}
.splitter::before {
	content: '';
	position: absolute;
	inset: -3px;
}
.splitter:hover,
.splitter:focus-visible {
	background: var(--office-accent);
	outline: none;
	box-shadow: 0 0 0 2px var(--office-accent);
}
.collapse {
	margin-inline-start: var(--office-space-1);
}
.immediate:not([hidden]) {
	display: flex;
	flex-direction: column;
	overflow: hidden;
}
.immediate-input {
	display: flex;
	flex: none;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--office-space-1);
	padding: var(--office-space-0-5, 2px) var(--office-space-2);
	border-top: var(--office-border-width) solid var(--office-border);
	font:
		13px / 19px ui-monospace,
		'Cascadia Mono',
		Consolas,
		'Courier New',
		monospace;
}
.immediate-input .prompt {
	color: var(--office-muted-foreground);
}
.immediate-input input {
	flex: 1 1 12rem;
	min-width: 0;
	min-height: var(--office-control-height);
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
}
.immediate-input input:focus-visible {
	border-color: var(--office-control-border);
}
.immediate-input input[aria-disabled='true'] {
	cursor: not-allowed;
}
.immediate-input .reason {
	flex: 1 1 100%;
	color: var(--office-muted-foreground);
	font: var(--office-font-size-sm) / 1.3 var(--office-font);
}
.tab-row {
	display: flex;
	align-items: center;
	padding: 0 var(--office-space-2);
	border-bottom: var(--office-border-width) solid var(--office-border);
	background: var(--office-surface);
}
.tabs {
	display: flex;
	flex: 1 1 auto;
}
[role='tab'] {
	border-radius: 0;
	border-bottom: 2px solid transparent;
}
[role='tab'][aria-selected='true'] {
	border-bottom-color: var(--office-accent);
	font-weight: 600;
}
[role='tabpanel'] {
	flex: 1 1 auto;
	min-height: 0;
	overflow: auto;
}
[role='tabpanel'][hidden] {
	display: none;
}
.immediate-log {
	box-sizing: border-box;
	flex: 1 1 auto;
	min-height: 0;
	overflow: auto;
	margin: 0;
	padding: var(--office-space-1) var(--office-space-2);
	font:
		13px / 19px ui-monospace,
		'Cascadia Mono',
		Consolas,
		'Courier New',
		monospace;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
.problems {
	margin: 0;
	padding: 0;
	list-style: none;
}
.problem {
	display: flex;
	width: 100%;
	justify-content: flex-start;
	gap: var(--office-space-2);
	border-radius: 0;
	text-align: start;
}
.problem .severity {
	flex: none;
	width: 6rem;
	font-weight: 600;
}
.problem.error .severity {
	color: var(--office-danger);
}
.problem .where {
	flex: none;
	color: var(--office-muted-foreground);
}
.immediate-log .echo {
	color: var(--office-muted-foreground);
}
.problems .more {
	padding: var(--office-space-1) var(--office-space-2);
	color: var(--office-muted-foreground);
}
.empty {
	margin: 0;
	padding: var(--office-space-2);
	color: var(--office-muted-foreground);
}
@container (max-width: 40rem) {
	.body {
		flex-direction: column;
	}
	.side {
		width: auto;
		max-width: none;
		max-height: 40%;
		border-bottom: var(--office-border-width) solid var(--office-border);
	}
	/* Stacked: the side has no width to drag. */
	.splitter.vertical {
		display: none;
	}
	.properties {
		display: none;
	}
	.bottom:not(.closed) {
		height: min(var(--_bottom, 7rem), 7rem);
	}
}
@media (max-width: 40rem) {
	:host([modal]) {
		padding: 0;
	}
	:host([modal]) .window {
		border-radius: 0;
	}
}
@media (pointer: coarse) {
	button,
	.property input,
	.immediate-input input {
		min-height: var(--office-target-size-touch);
		min-width: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.window,
	.title,
	.toolbar,
	.side,
	.bottom,
	.tab-row,
	h3,
	.immediate-input {
		border-color: CanvasText;
	}
	.splitter {
		background: CanvasText;
	}
	.splitter:hover,
	.splitter:focus-visible {
		forced-color-adjust: none;
		background: Highlight;
		box-shadow: 0 0 0 2px Highlight;
	}
	button[aria-pressed='true'],
	[role='tab'][aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
		border-bottom-color: HighlightText;
	}
	button:disabled,
	button:disabled .glyph {
		color: GrayText;
	}
	.tool-run,
	.tool-reset {
		color: ButtonText;
	}
	.banner {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
}
`,ie={sourceChange:"office-vba-source-change",insert:"office-vba-module-insert",remove:"office-vba-module-remove",rename:"office-vba-module-rename",run:"office-vba-run",reset:"office-vba-reset",immediate:"office-vba-immediate",close:"office-vba-editor-close"},Wr,Ap=(Wr=class extends Rr{constructor(){super();g(this,"opened",[]);g(this,"returnFocus",null);g(this,"immediateLog",new Qf(()=>this.renderRoot));g(this,"history","");this.project=null,this.active="",this.highlighter=null,this.running=!1,this.modal=!1,this.immediateDisabledReason="",this.note="",this.locale="",this.strings=null,this.explorerOpen=!0,this.tab="immediate",this.selected="",this.nameDraft=null,this.nameError="",this.sideWidth=Za.initial,this.bottomHeight=Qa.initial,this.bottomOpen=!0,this.addEventListener("keydown",e=>this.onKey(e))}get t(){return Vt(nt(this.locale,this.strings))}get modules(){return this.project&&!this.project.locked?this.project.modules:[]}module(e){return this.modules.find(r=>r.id===e)??null}get editable(){return!!this.project&&!this.project.locked&&!this.project.readOnly}get codePane(){return this.renderRoot.querySelector(`office-ui-vba-code-pane[data-module="${CSS.escape(this.active)}"]`)}get immediateLines(){return this.immediateLog.lines}appendImmediate(e){this.immediateLog.append(e)}clearImmediate(){this.immediateLog.clear()}openModule(e,r,n){var o,i;this.module(e)&&(this.active=e,this.selected=e,r!==void 0?(o=this.codePane)==null||o.reveal(r,n):(i=this.codePane)==null||i.focusCode())}willUpdate(e){var n,o;let r=new Set(this.modules.map(i=>i.id));if(this.active&&this.project&&!r.has(this.active)&&(this.active=""),!this.active&&e.has("project")&&(this.active=((n=this.modules.find(i=>i.kind!=="document"))==null?void 0:n.id)??((o=this.modules[0])==null?void 0:o.id)??""),this.opened=this.opened.filter(i=>r.has(i)),this.active&&!this.opened.includes(this.active)&&(this.opened=[...this.opened,this.active]),(!this.selected||!r.has(this.selected))&&(this.selected=this.active),e.has("selected")&&(this.nameDraft=null,this.nameError=""),e.has("modal")&&this.modal){let i=rr(this.ownerDocument);this.returnFocus=i instanceof HTMLElement&&!this.contains(i)?i:null}}updated(e){var o;let r=[...this.renderRoot.querySelectorAll(".toolbar .tool")];Ja(r,r.find(i=>i.tabIndex===0)),this.immediateLog.sync();let n=this.codePane;this.history=`${!!(n!=null&&n.canUndo)}${!!(n!=null&&n.canRedo)}`,e.has("modal")&&this.modal?(o=this.codePane)==null||o.focusCode():e.has("modal")&&e.get("modal")&&this.restoreFocus()}disconnectedCallback(){super.disconnectedCallback(),this.modal&&this.restoreFocus()}restoreFocus(){let e=this.returnFocus;this.returnFocus=null,e!=null&&e.isConnected&&e.focus()}run(){var r,n,o;if(!this.active||this.running||(r=this.project)!=null&&r.locked)return;let e=((o=(n=this.codePane)==null?void 0:n.currentProcedure)==null?void 0:o.name)??null;this.fire(ie.run,{module:this.active,procedure:e})}async confirmRemove(){let e=this.module(this.selected);!e||!this.editable||e.kind==="document"||await wo({title:this.t("removeTitle"),message:this.t("removeMessage",{module:e.name}),confirmLabel:this.t("removeConfirm"),cancelLabel:this.t("cancel"),tone:"danger",host:this})&&this.fire(ie.remove,{module:e.id})}commitName(){var i;let e=this.module(this.selected),r=(this.nameDraft??"").trim();if(!e||this.nameDraft===null||r===e.name)return;let n=this.modules.some(s=>s.id!==e.id&&s.name.toLowerCase()===r.toLowerCase()),o=((i=this.project)==null?void 0:i.name)??"";o&&r.toLowerCase()===o.toLowerCase()?this.nameError=this.t("duplicateModuleName",{name:r}):lp(r,o)?n?this.nameError=this.t("duplicateModuleName",{name:r}):(this.nameError="",this.nameDraft=null,this.fire(ie.rename,{module:e.id,name:r})):this.nameError=this.t("invalidModuleName")}onKey(e){let r=this.renderRoot,n=r.querySelector(".window");if(!vp(e,n))if(e.key==="F5"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey)e.preventDefault(),e.stopPropagation(),this.run();else if(e.key==="F6"){e.preventDefault();let o=pp(r,this.codePane),i=bp(o,rr(this.ownerDocument)),s=e.shiftKey?-1:1;mp(o[(i+s+o.length)%o.length])}else{if(gp(r,e))return;this.modal&&e.key==="Escape"&&!e.defaultPrevented?(e.preventDefault(),this.fire(ie.close,{})):this.modal&&n&&Cp(e,n)}}onCodeChange(e){e.stopPropagation();let r=e.target,n=e.detail;this.fire(ie.sourceChange,{module:r.dataset.module??"",get source(){return n.source}}),`${r.canUndo}${r.canRedo}`!==this.history&&this.requestUpdate()}selectTab(e){this.tab=e,this.bottomOpen=!0}},g(Wr,"styles",ar(kp)),g(Wr,"properties",{project:{attribute:!1},active:{type:String},highlighter:{attribute:!1},running:hn,modal:hn,immediateDisabledReason:{type:String,attribute:"immediate-disabled-reason"},note:{type:String},locale:{type:String},strings:{attribute:!1},explorerOpen:{state:!0},tab:{state:!0},selected:{state:!0},nameDraft:{state:!0},nameError:{state:!0},sideWidth:{state:!0},bottomHeight:{state:!0},bottomOpen:{state:!0}}),Wr),Dp=`:host {
	display: block;
	min-height: 0;
	overflow: auto;
	background: var(--office-background);
	color: var(--office-foreground);
	font: var(--office-font-size) / 1.3 var(--office-font);
}
:host([hidden]) {
	display: none !important;
}
[role='tree'] {
	position: relative;
	padding: var(--office-space-1) 0;
}
/* The Tab stop when it is scrolled out of the drawn rows: drawn in its place, out of the flow. */
.away {
	position: absolute;
	inset-inline: 0;
}
.item {
	outline: none;
}
.row {
	display: flex;
	align-items: center;
	gap: var(--office-space-1);
	min-height: var(--office-control-height);
	padding-inline-end: var(--office-space-2);
	white-space: nowrap;
	cursor: default;
	user-select: none;
}
.row:hover {
	background: var(--office-surface);
}
.item[aria-selected='true'] {
	background: var(--office-selected);
	box-shadow: inset 3px 0 0 var(--office-accent);
}
.item:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.twisty {
	display: inline-block;
	width: 1em;
	flex: none;
	color: var(--office-muted-foreground);
	text-align: center;
}
.glyph {
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: currentColor;
	stroke-width: var(--office-icon-stroke);
	stroke-linecap: round;
	stroke-linejoin: round;
}
.locked {
	margin-inline-start: var(--office-space-2);
	color: var(--office-muted-foreground);
	font-style: italic;
}
@media (pointer: coarse) {
	.row {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	.item[aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
		box-shadow: none;
	}
	.item:focus-visible {
		outline-color: CanvasText;
	}
}
`,qt="project";function Fp(t,e){if(!t)return[];let r=[{id:qt,parent:null,expandable:!t.locked}];if(t.locked||e.has(qt))return r;let n=new Map;for(let o of t.modules){let i=n.get(o.kind);i?i.push(o):n.set(o.kind,[o])}for(let o of t.groups){let i=n.get(o.kind);if(!(i!=null&&i.length))continue;let s=`group-${o.kind}`;if(r.push({id:s,parent:qt,expandable:!0}),!e.has(s))for(let a of i)r.push({id:`module-${a.id}`,parent:s,expandable:!1,module:a})}return r}function Sp(t){let e=new Map;for(let n of t)e.set(n.parent,(e.get(n.parent)??0)+1);let r=new Map;return t.map(n=>{let o=(r.get(n.parent)??0)+1;r.set(n.parent,o);let i=n.parent===null?1:n.module?3:2;return{row:n,level:i,size:e.get(n.parent)??1,position:o}})}var Mp=300,ki=30;function Ai(t,e,r,n){if(n<=Mp)return{from:0,to:n};let o=r>0?r:24,i=Math.floor(Math.max(0,t)/o),s=Math.ceil((e>0?e:600)/o);return{from:Math.max(0,i-ki),to:Math.min(n,i+s+ki)}}var Di={select:"office-vba-module-select",open:"office-vba-module-open"},Tp=24,zr,$p=(zr=class extends Rr{constructor(){super();g(this,"rowHeight",Tp);g(this,"drawn",{from:0,to:0});this.project=null,this.selected="",this.locale="",this.strings=null,this.collapsed=new Set,this.focusId="",this.addEventListener("scroll",()=>this.onScroll())}rows(){return Fp(this.project,this.collapsed)}toggle(e,r){let n=new Set(this.collapsed);r?n.delete(e):n.add(e),this.collapsed=n}moveTo(e,r){var o;if(!e)return;let n=r.indexOf(e)*this.rowHeight;n<this.scrollTop?this.scrollTop=n:n+this.rowHeight>this.scrollTop+this.clientHeight&&(this.scrollTop=n+this.rowHeight-this.clientHeight),this.focusId=e.id,this.requestUpdate(),(o=this.rowElement(e.id))==null||o.focus(),e.module&&e.module.id!==this.selected&&(this.selected=e.module.id,this.fire(Di.select,{module:e.module.id}))}rowElement(e){return[...this.renderRoot.querySelectorAll("[data-row]")].find(r=>r.dataset.row===e)}activate(e,r){e.module?this.fire(Di.open,{module:e.module.id}):e.expandable&&this.toggle(e.id,!r)}onKey(e){let r=this.rows(),n=this.current(r),o=Math.max(0,r.findIndex(c=>c.id===n)),i=r[o];if(!i)return;let s=i.expandable&&!this.collapsed.has(i.id),a=Math.max(1,Math.floor(this.clientHeight/this.rowHeight)-1),u={ArrowDown:r[o+1],ArrowUp:r[o-1],PageDown:r[Math.min(r.length-1,o+a)],PageUp:r[Math.max(0,o-a)],Home:r[0],End:r.at(-1)};if(Object.hasOwn(u,e.key))this.moveTo(u[e.key],r);else if(e.key==="ArrowRight")i.expandable&&!s?this.toggle(i.id,!0):s&&this.moveTo(r[o+1],r);else if(e.key==="ArrowLeft")s?this.toggle(i.id,!1):this.moveTo(r.find(c=>c.id===i.parent),r);else if(e.key==="Enter")this.activate(i,s);else return;e.preventDefault()}onScroll(){let e=this.rows().length,r=Ai(this.scrollTop,this.clientHeight,this.rowHeight,e);(r.from<this.drawn.from||r.to>this.drawn.to)&&this.requestUpdate()}current(e){if(e.some(n=>n.id===this.focusId))return this.focusId;let r=`module-${this.selected}`;return e.some(n=>n.id===r)?r:qt}label(e){var o;let r=this.project;if(e.module)return{text:e.module.name,icon:Yf(e.module.kind)};if(e.id===qt)return{text:r.document?`${r.name} (${r.document})`:r.name,icon:ir("project")};let n=e.id.slice(6);return{text:((o=r.groups.find(i=>i.kind===n))==null?void 0:o.label)??n,icon:ir("folder")}}updated(e){var n;if(e.has("selected")&&this.selected){let o=this.rows().findIndex(s=>{var a;return((a=s.module)==null?void 0:a.id)===this.selected}),i=o*this.rowHeight;o>=0&&(i<this.scrollTop||i+this.rowHeight>this.scrollTop+this.clientHeight)&&(this.scrollTop=Math.max(0,i-Math.floor(this.clientHeight/3)))}let r=((n=this.renderRoot.querySelector('[role="treeitem"]'))==null?void 0:n.getBoundingClientRect().height)??0;r>0&&Math.abs(r-this.rowHeight)>.5&&(this.rowHeight=r,this.requestUpdate())}render(){let e=Vt(nt(this.locale,this.strings)),r=this.rows(),n=this.current(r),o=Sp(r),i=r.findIndex(p=>p.id===n),{from:s,to:a}=Ai(this.scrollTop,this.clientHeight,this.rowHeight,r.length);this.drawn={from:s,to:a};let u=s*this.rowHeight,c=(r.length-a)*this.rowHeight,d=o.slice(s,a),f=i>=0&&(i<s||i>=a)?o[i]:null;return f&&d.push(f),A`<div
			role="tree"
			aria-label=${e("projectTree")}
			style=${`padding-block: calc(${u}px + var(--office-space-1)) calc(${c}px + var(--office-space-1))`}
			@keydown=${this.onKey}
			>${d.map(({row:p,level:m,size:b,position:E})=>{var $;let C=p.expandable&&!this.collapsed.has(p.id),{text:x,icon:D}=this.label(p);return A`<div
					role="treeitem"
					data-row=${p.id}
					aria-level=${m}
					aria-setsize=${b}
					aria-posinset=${E}
					aria-expanded=${p.expandable?String(C):P}
					aria-selected=${p.module?String(p.module.id===this.selected):P}
					tabindex=${p.id===n?"0":"-1"}
					class=${p===(f==null?void 0:f.row)?"item row away":"item row"}
					style=${`padding-inline-start: calc(${m-1} * 1.25rem + 0.25rem)${p===(f==null?void 0:f.row)?`; top: calc(${i*this.rowHeight}px + var(--office-space-1))`:""}`}
					@focus=${()=>this.focusId=p.id}
					@click=${()=>this.moveTo(p,r)}
					@dblclick=${()=>this.activate(p,C)}
					><span
						class="twisty"
						aria-hidden="true"
						@click=${M=>{p.expandable&&(M.stopPropagation(),this.toggle(p.id,!C),this.moveTo(p,this.rows()))}}
						>${p.expandable?C?"▾":"▸":""}</span
					>${D}<span class="label">${x}</span>${p.id===qt&&(($=this.project)!=null&&$.locked)?A`<span class="locked">${e("lockedTitle")}</span>`:P}</div
				>`})}</div
		>`}},g(zr,"styles",ar(Dp)),g(zr,"properties",{project:{attribute:!1},selected:{type:String},locale:{type:String},strings:{attribute:!1},collapsed:{state:!0},focusId:{state:!0}}),zr),eu=Rt("office-ui-vba-project-tree",()=>$p),Ip=class extends Ap{render(){let t=this.t,e=this.project,r=!!(e!=null&&e.locked),n=this.editable,o=this.module(this.selected),i=this.codePane,s=this.modules.flatMap(d=>(d.diagnostics??[]).map(f=>({...f,module:d}))),a=tp({editable:n,running:this.running,canUndo:!!(i!=null&&i.canUndo),canRedo:!!(i!=null&&i.canRedo),hasCode:!!this.module(this.active),module:o,explorerOpen:this.explorerOpen},t,{insert:d=>this.fire(ie.insert,{kind:d}),remove:()=>{this.confirmRemove()},undo:()=>{i==null||i.undo(),this.requestUpdate()},redo:()=>{i==null||i.redo(),this.requestUpdate()},find:d=>i==null?void 0:i.openFind(d),run:()=>this.run(),reset:()=>this.fire(ie.reset,{}),toggleExplorer:()=>this.explorerOpen=!this.explorerOpen}),u=op({project:e,selected:this.selected,module:o,open:this.explorerOpen,locale:this.locale,strings:this.strings,draft:this.nameDraft,error:this.nameError,editable:n},t,{select:d=>this.selected=d,open:d=>this.openModule(d),input:d=>{this.nameDraft=d,this.nameError=""},commit:()=>this.commitName(),revert:()=>{this.nameDraft=null,this.nameError=""}}),c=up({tab:this.tab,open:this.bottomOpen,problems:s,immediateReason:this.immediateDisabledReason},t,{select:d=>this.selectTab(d),toggle:()=>this.bottomOpen=!this.bottomOpen,clear:()=>this.clearImmediate(),open:d=>this.openModule(d.module.id,d.line,d.column),immediateKey:d=>this.immediateLog.onKey(d,f=>this.fire(ie.immediate,{text:f}))});return yp({t,modal:this.modal,title:e?t("editorTitleProject",{project:e.name}):t("editorTitle"),toolbar:a,banner:e!=null&&e.readOnly&&!r?e.readOnlyReason??t("readOnly"):this.note,side:u,explorerOpen:this.explorerOpen,sideWidth:this.sideWidth,bottomHeight:this.bottomHeight,bottomOpen:this.bottomOpen,panes:wp({t,locked:r,active:this.active,modules:this.opened.map(d=>this.module(d)).filter(d=>!!d),editable:n,locale:this.locale,strings:this.strings,highlighter:this.highlighter}),bottom:c,close:()=>this.fire(ie.close,{}),resizeSide:d=>this.sideWidth=d,resizeBottom:d=>this.bottomHeight=d,codeChange:d=>this.onCodeChange(d)})}},Pp=Rt("office-ui-vba-editor",()=>Ip,[eu,Ha]),Hr,Np=(Hr=class extends vr{constructor(){super(),this.kind="prompt",this.locale="",this.strings=null}get confirmFirst(){return!0}willUpdate(t){super.willUpdate(t);let e=nt(this.locale,this.strings);this.confirmLabel=e.ok,this.cancelLabel=e.cancel,this.heading||(this.heading=e.defaultTitle)}},g(Hr,"resultEvent","office-vba-inputbox-result"),g(Hr,"properties",{...vr.properties,locale:{type:String},strings:{attribute:!1}}),Hr),tu=Rt("office-ui-vba-inputbox",()=>Np);function gt(t,e,r,n,o=""){let i=r.reason?`${e}-reason`:void 0;return A`<button
			type="button"
			class=${o||P}
			data-command=${e}
			?disabled=${!r.enabled&&!i}
			aria-disabled=${!r.enabled&&i?"true":P}
			aria-describedby=${i??P}
			title=${r.reason??P}
			@click=${n}
			>${t}</button
		>${i?A`<span id=${i} class="sr-only">${r.reason}</span>`:P}`}function Lp(t,e,r,n){let o=(i,s)=>()=>{s.enabled&&n(i)};return A`<div class="commands"
		>${gt(r("run"),"run",t.run,o("run",t.run))}${gt(r("stepInto"),"step-into",t.stepInto,()=>{})}${gt(r("edit"),"edit",t.edit,o("edit",t.edit))}${gt(r("create"),"create",t.create,o("create",t.create))}${gt(r("delete"),"delete",t.delete,o("delete",t.delete))}${e?gt(r("options"),"options",t.options,o("options",t.options)):P}${gt(r("cancel"),"cancel",{enabled:!0},()=>n("cancel"),"cancel")}</div
	>`}function Op(t,e,r,n,o,i){return t.length?A`${t.map((s,a)=>A`<div
				id=${`macro-${a}`}
				role="option"
				class="option"
				aria-selected=${s===r||!r&&a===n?"true":"false"}
				?data-active=${a===n}
				@click=${()=>i.pick(s,a)}
				@dblclick=${()=>{i.pick(s,a),i.run()}}
				>${un(s,e)}</div
			>`)}`:A`<p class="empty">${o("noMacros")}</p>`}function Rp(t,e){return t&&t!==t.toLocaleLowerCase()?e("shortcutCtrlShift"):e("shortcutCtrl")}function Vp(t,e,r){return A`<office-ui-dialog
		?open=${t!==null}
		class="options-dialog"
		heading=${e("optionsTitle")}
		close-label=${e("close")}
		@office-dialog-close=${n=>{n.target===n.currentTarget&&(n.preventDefault(),r.cancel())}}
		>${t?jp(t,e,r):P}</office-ui-dialog
	>`}function jp(t,e,r){let n=()=>{if(!dp(t.shortcut))return r.change({...t,error:e("invalidShortcut")});r.save(t)};return A`<div class="options"
			><p class="options-macro">${e("optionsMacro",{name:t.macro.name})}</p
			><label for="shortcut">${e("shortcutKey")}</label
			><div class="shortcut"
				><span id="shortcut-prefix">${Rp(t.shortcut,e)}</span
				><input
					id="shortcut"
					type="text"
					maxlength="1"
					autocomplete="off"
					spellcheck="false"
					aria-describedby=${t.error?"shortcut-prefix shortcut-hint shortcut-error":"shortcut-prefix shortcut-hint"}
					aria-invalid=${t.error?"true":"false"}
					.value=${et(t.shortcut)}
					@input=${o=>r.change({...t,shortcut:o.target.value,error:""})}
					@keydown=${o=>{o.key==="Enter"&&!o.isComposing&&(o.preventDefault(),n())}} /></div
			><p id="shortcut-hint" class="hint">${e("shortcutHint")}</p>${t.error?A`<p id="shortcut-error" class="error" role="alert">${t.error}</p>`:P}<label for="options-description">${e("description")}</label
			><textarea
				id="options-description"
				rows="4"
				.value=${et(t.description)}
				@input=${o=>r.change({...t,description:o.target.value})}
			></textarea></div
		><button slot="footer" type="button" class="primary" data-command="options-ok" @click=${n}
			>${e("ok")}</button
		><button
			slot="footer"
			type="button"
			data-command="options-cancel"
			@click=${()=>r.cancel()}
			>${e("cancel")}</button
		>`}var Up=`:host {
	display: contents;
}
office-ui-dialog {
	/* A dark page leaves the shared scrim too faint: darken it there. */
	--office-overlay: light-dark(rgb(0 0 0 / 40%), rgb(0 0 0 / 65%));
}
office-ui-dialog::part(box) {
	width: min(34rem, calc(100vw - 2 * var(--office-space-4)));
	border-color: light-dark(
		var(--office-border),
		color-mix(in srgb, var(--office-foreground) 35%, var(--office-background))
	);
	box-shadow: var(--office-shadow-lg);
}
office-ui-dialog.options-dialog::part(box) {
	width: min(24rem, calc(100vw - 2 * var(--office-space-4)));
}
.layout {
	display: flex;
	gap: var(--office-space-4);
	align-items: stretch;
}
.main {
	display: flex;
	flex: 1 1 auto;
	flex-direction: column;
	gap: var(--office-space-1);
	min-width: 0;
}
.main label {
	margin-top: var(--office-space-2);
}
.main label:first-child {
	margin-top: 0;
}
input,
select,
textarea {
	box-sizing: border-box;
	width: 100%;
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius-md);
	background: var(--office-background);
	color: var(--office-foreground);
	font: inherit;
}
textarea {
	resize: vertical;
}
input:focus-visible,
select:focus-visible,
textarea:focus-visible,
button:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.list {
	box-sizing: border-box;
	height: 11rem;
	overflow: auto;
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius-md);
	background: var(--office-background);
}
.option {
	padding: var(--office-space-1) var(--office-space-2);
	cursor: default;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.option:hover {
	background: var(--office-surface);
}
.option[aria-selected='true'] {
	background: var(--office-selected);
	box-shadow: inset 3px 0 0 var(--office-accent);
}
.option[data-active] {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
.empty {
	margin: 0;
	padding: var(--office-space-2);
	color: var(--office-muted-foreground);
}
.description {
	margin-top: var(--office-space-2);
}
.description p {
	min-height: 2.8em;
	margin: var(--office-space-1) 0 0;
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	white-space: pre-wrap;
	overflow-wrap: anywhere;
}
.notice {
	margin: var(--office-space-2) 0 0;
	padding: var(--office-space-1-5) var(--office-space-2);
	border-radius: var(--office-radius-md);
	background: var(--office-notice-background);
	color: var(--office-notice-foreground);
}
.commands {
	display: flex;
	flex: none;
	flex-direction: column;
	gap: var(--office-space-2);
	width: 8rem;
}
button {
	box-sizing: border-box;
	min-height: var(--office-control-height-lg);
	padding: var(--office-space-1) var(--office-space-3);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
	color: var(--office-foreground);
	font: 500 var(--office-font-size) / 1.2 var(--office-font);
	cursor: pointer;
	touch-action: manipulation;
}
button:hover:not(:disabled, [aria-disabled='true']) {
	background: var(--office-selected);
}
/* Unavailable commands stay readable (a reason is announced for most): softer, not faint. */
button:disabled,
button[aria-disabled='true'] {
	border-style: dashed;
	background: transparent;
	color: color-mix(in srgb, var(--office-foreground) 72%, var(--office-background));
	cursor: not-allowed;
}
button.primary {
	border-color: var(--office-accent);
	background: var(--office-accent);
	color: var(--office-accent-foreground);
}
.commands .cancel {
	margin-top: auto;
}
.options {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1);
}
.options-macro {
	margin: 0 0 var(--office-space-2);
	overflow-wrap: anywhere;
}
.shortcut {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
}
.shortcut input {
	width: 3rem;
	text-align: center;
}
.hint {
	margin: 0 0 var(--office-space-2);
	color: var(--office-muted-foreground);
	font-size: var(--office-font-size-sm);
}
.error {
	margin: 0 0 var(--office-space-2);
	color: var(--office-danger);
}
.sr-only {
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}
@media (max-width: 30rem) {
	.layout {
		flex-direction: column;
	}
	.commands {
		flex-direction: row;
		flex-wrap: wrap;
		width: auto;
	}
	.commands button {
		flex: 1 1 6rem;
	}
	.commands .cancel {
		margin-top: 0;
	}
}
@media (pointer: coarse) {
	button,
	input,
	select {
		min-height: var(--office-target-size-touch);
	}
	input,
	select,
	textarea {
		font-size: var(--office-font-size-touch);
	}
	.option {
		padding-block: var(--office-space-2);
	}
}
@media (forced-colors: active) {
	.option[aria-selected='true'] {
		forced-color-adjust: none;
		background: Highlight;
		color: HighlightText;
		box-shadow: none;
	}
	.option[data-active] {
		outline-color: CanvasText;
	}
	button:disabled,
	button[aria-disabled='true'] {
		color: GrayText;
		border-color: GrayText;
	}
	button.primary {
		border-color: ButtonText;
		background: ButtonFace;
		color: ButtonText;
	}
	.notice,
	.description p {
		border: 1px solid CanvasText;
		background: Canvas;
		color: CanvasText;
	}
}
`,Qe={run:"office-vba-macro-run",edit:"office-vba-macro-edit",create:"office-vba-macro-create",delete:"office-vba-macro-delete",optionsChange:"office-vba-macro-options-change",scopeChange:"office-vba-macro-scope-change",close:"office-vba-macros-close"},_p={macros:[],scopes:[],canRun:!1,canEdit:!1},qr,Wp=(qr=class extends Rr{constructor(){super();g(this,"soft",!1);this.open=!1,this.model=_p,this.locale="",this.strings=null,this.typed="",this.query="",this.active=-1,this.picked=null,this.draft=null}get t(){return Vt(nt(this.locale,this.strings))}get scope(){var e;return this.model.scope??((e=this.model.scopes[0])==null?void 0:e.id)??""}get sorted(){return hp(this.model.macros)}get named(){return vo(this.model.macros,this.typed,this.picked)}detail(e){return{macro:e,name:this.typed.trim(),scope:this.scope}}willUpdate(e){var r;if(e.has("open")&&this.open||e.has("model")&&!this.typed){let n=this.model.selected??((r=this.sorted[0])==null?void 0:r.name)??"";this.picked=vo(this.model.macros,n),this.typed=this.picked?un(this.picked,this.model.macros):n,this.query="",this.active=-1,this.draft=null}e.has("model")&&this.picked&&!this.model.macros.includes(this.picked)&&(this.picked=null)}updated(e){var n,o,i;let r=e.has("draft")&&this.draft&&!e.get("draft")?"#shortcut":e.has("open")&&this.open?"#name":"";r&&((n=this.renderRoot.querySelector(r))==null||n.focus()),(e.has("active")||e.has("open"))&&((i=(o=this.renderRoot.querySelector(this.active>=0?`#macro-${this.active}`:'.option[aria-selected="true"]'))==null?void 0:o.scrollIntoView)==null||i.call(o,{block:"nearest"}))}focusName(){var e;(e=this.renderRoot.querySelector("#name"))==null||e.focus()}close(){this.open=!1,this.draft=null,this.fire(Qe.close,this.detail(null))}async command(e){let r=this.named;if(e==="cancel")return this.close();if(e==="options"){r&&(this.draft={macro:r,shortcut:r.shortcut??"",description:r.description??"",error:""});return}if(e==="delete"){if(!r)return;await wo({title:this.t("deleteTitle"),message:this.t("deleteMessage",{name:un(r,this.model.macros)}),confirmLabel:this.t("yes"),cancelLabel:this.t("no"),tone:"danger",host:this.renderRoot.querySelector("office-ui-dialog")})&&this.fire(Qe.delete,this.detail(r));return}this.fire(Qe[e],this.detail(e==="create"?null:r)),this.open=!1}pick(e,r){this.picked=e,this.typed=un(e,this.model.macros),this.active=r,this.soft=!1}onInput(e,r){this.typed=e,this.query=e,this.picked=null,this.active=e.trim()&&r(e).length?0:-1,this.soft=this.active===0}onNameKey(e,r){if(e.key==="ArrowDown"||e.key==="ArrowUp"){if(e.preventDefault(),!r.length)return;let n=e.key==="ArrowDown"?this.soft?0:1:-1,o=Math.min(r.length-1,Math.max(0,this.active+n));this.pick(r[o],o)}else e.key==="Enter"&&!e.isComposing&&(e.preventDefault(),wi(this.model,this.typed,this.t,this.picked).run.enabled&&this.command("run"))}saveOptions(e){this.draft=null,this.fire(Qe.optionsChange,{...this.detail(e.macro),shortcut:e.shortcut,description:e.description})}render(){let e=this.t,r=this.model,n=this.sorted,o=Bi(n,this.query),i=this.named,s=wi(r,this.typed,e,this.picked),a=this.active>=0&&this.active<o.length?`macro-${this.active}`:"",u=r.canRun?"":r.disabledReason??e("macrosDisabled");return A`<office-ui-dialog
				?open=${this.open}
				heading=${e("macrosTitle")}
				close-label=${e("close")}
				@office-dialog-close=${c=>{c.target===c.currentTarget&&(c.preventDefault(),this.close())}}
				><div class="layout"
					><div class="main"
						><label for="name">${e("macroName")}</label
						><input
							id="name"
							type="text"
							role="combobox"
							autocomplete="off"
							spellcheck="false"
							aria-autocomplete="list"
							aria-expanded="true"
							aria-controls="list"
							aria-activedescendant=${a||P}
							.value=${et(this.typed)}
							@input=${c=>this.onInput(c.target.value,d=>Bi(n,d))}
							@keydown=${c=>this.onNameKey(c,o)}
						/><div id="list" class="list" role="listbox" aria-label=${e("macroList")}
							>${Op(o,r.macros,i,this.active,e,{pick:(c,d)=>this.pick(c,d),run:()=>r.canRun&&void this.command("run")})}</div
						><label for="scope">${e("macrosIn")}</label
						><select
							id="scope"
							.value=${et(this.scope)}
							@change=${c=>this.fire(Qe.scopeChange,{...this.detail(null),scope:c.target.value})}
							>${r.scopes.map(c=>A`<option value=${c.id} ?selected=${c.id===this.scope}
										>${c.label}</option
									>`)}</select
						><div class="description" role="group" aria-labelledby="description-label"
							><span id="description-label">${e("description")}</span
							><p>${(i==null?void 0:i.description)||(i?e("noDescription"):"")}</p></div
						><slot name="macro-trust"
							>${u?A`<p class="notice" role="note">${u}</p>`:P}</slot
						></div
					>${Lp(s,r.hasOptions!==!1,e,c=>{this.command(c)})}</div
				></office-ui-dialog
			>${Vp(this.draft,e,{change:c=>this.draft=c,save:c=>this.saveOptions(c),cancel:()=>this.draft=null})}`}},g(qr,"styles",ar(Up)),g(qr,"properties",{open:hn,model:{attribute:!1},locale:{type:String},strings:{attribute:!1},typed:{state:!0},query:{state:!0},active:{state:!0},picked:{state:!0},draft:{state:!0}}),qr),zp=Rt("office-ui-vba-macros-dialog",()=>Wp,[pu]),Hp=`/* VBA MsgBox on top of the message dialog's sheet: icon beside the prompt, buttons in a row. */
.message-row {
	display: flex;
	align-items: flex-start;
	gap: var(--office-space-3);
}
.message-row.end {
	justify-content: flex-end;
	text-align: end;
}
.message-row .message {
	flex: 1 1 auto;
	min-width: 0;
	max-height: 50vh;
}
.msgbox-icon {
	flex: none;
	width: 32px;
	height: 32px;
}
.msgbox-icon .disc {
	stroke: none;
}
.msgbox-icon .mark {
	fill: none;
	stroke-width: 3;
	stroke-linecap: round;
	stroke-linejoin: round;
}
.icon-critical .disc {
	fill: var(--office-danger);
}
.icon-critical .mark {
	stroke: var(--office-danger-foreground);
}
.icon-question .disc,
.icon-information .disc {
	fill: var(--office-accent);
}
.icon-question .mark,
.icon-information .mark {
	stroke: var(--office-accent-foreground);
}
.icon-question .dot,
.icon-information .dot {
	fill: var(--office-accent-foreground);
}
.icon-exclamation .disc {
	fill: var(--office-warning);
}
.icon-exclamation .mark {
	stroke: var(--office-foreground);
}
.icon-exclamation .dot {
	fill: var(--office-foreground);
}
.actions {
	justify-content: flex-end;
}
/* The default button is outlined, as the Windows message box draws it, not filled. */
button.default {
	border-color: var(--office-accent);
	box-shadow: inset 0 0 0 1px var(--office-accent);
}
@media (forced-colors: active) {
	button.default {
		border-color: Highlight;
		box-shadow: inset 0 0 0 1px Highlight;
	}
	.msgbox-icon .disc {
		fill: Canvas;
		stroke: CanvasText;
		stroke-width: 1.5;
	}
	.msgbox-icon .mark {
		stroke: CanvasText;
	}
	.msgbox-icon .dot {
		fill: CanvasText;
	}
}
`,Vn={vbMsgBoxHelpButton:16384,vbMsgBoxRight:524288,vbMsgBoxRtlReading:1048576},qp={vbOK:1,vbCancel:2,vbAbort:3,vbRetry:4,vbIgnore:5,vbYes:6,vbNo:7},{vbOK:ru,vbCancel:Eo,vbAbort:Kp,vbRetry:Gp,vbIgnore:Yp,vbYes:Jp,vbNo:Xp}=qp,Fi={label:"ok",result:ru},jn={label:"cancel",result:Eo},Si={label:"yes",result:Jp},Mi={label:"no",result:Xp},Ti={label:"retry",result:Gp},$i=[[Fi],[Fi,jn],[{label:"abort",result:Kp},Ti,{label:"ignore",result:Yp}],[Si,Mi,jn],[Si,Mi],[Ti,jn]],Zp=[null,"critical","question","exclamation","information"];function Qp(t=0){let e=Number.isFinite(t)?Math.trunc(t)>>>0:0,r=$i[e&15]??$i[0],n=Zp[e>>4&15]??null,o=e>>8&15,i=o<r.length?o:0,s=r.find(a=>a.result===Eo)?Eo:r.length===1?ru:null;return{buttons:r,icon:n,defaultIndex:i,escapeResult:s,alignEnd:(e&Vn.vbMsgBoxRight)!==0,rtl:(e&Vn.vbMsgBoxRtlReading)!==0,helpRequested:(e&Vn.vbMsgBoxHelpButton)!==0}}var em={critical:"iconCritical",question:"iconQuestion",exclamation:"iconExclamation",information:"iconInformation"},pr,tm=(pr=class extends vr{constructor(){super();g(this,"answer",0);this.kind="alert",this.buttons=0,this.locale="",this.strings=null}get layout(){return Qp(this.buttons)}choose(e){this.layout.buttons.some(r=>r.result===e)&&(this.answer=e,this.finish(!0))}resultDetail(e){return{confirmed:e,value:String(this.answer),button:this.answer}}dismiss(e){let r=this.layout.escapeResult;e==="escape"&&r!==null&&this.choose(r)}accept(){let{buttons:e,defaultIndex:r}=this.layout,n=e[r];n&&this.choose(n.result)}initialFocus(){return this.renderRoot.querySelector("button[data-default]")}renderContent(e,r){let n=Vt(nt(this.locale,this.strings)),o=this.layout,i=this.heading||n("defaultTitle");return A`<h2 id=${e}>${i}</h2>
			<div
				id=${r}
				class=${o.alignEnd?"message-row end":"message-row"}
				dir=${o.rtl?"rtl":"auto"}
				>${o.icon?Xf(o.icon,n(em[o.icon])):""}<p class="message"
					>${this.message}</p
				></div
			>
			<div class="actions" dir=${o.rtl?"rtl":"ltr"}
				>${o.buttons.map((s,a)=>A`<button
							type="button"
							class=${a===o.defaultIndex?"default":""}
							?data-default=${a===o.defaultIndex}
							data-result=${s.result}
							@click=${()=>this.choose(s.result)}
							>${n(s.label)}</button
						>`)}</div
			>`}},g(pr,"resultEvent","office-vba-msgbox-result"),g(pr,"styles",[...vr.styles,...ar(Hp).slice(1)]),g(pr,"properties",{...vr.properties,buttons:{type:Number},locale:{type:String},strings:{attribute:!1}}),pr),nu=Rt("office-ui-vba-msgbox",()=>tm),rm=`:host {
	position: relative;
	display: block;
	flex: none;
}
:host([hidden]) {
	display: none !important;
}
button.details {
	box-sizing: border-box;
	flex: none;
	min-height: var(--office-control-height);
	padding: var(--office-space-1) var(--office-space-2);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius);
	background: transparent;
	color: inherit;
	font: inherit;
	text-decoration: underline;
	cursor: pointer;
	touch-action: manipulation;
}
button.details:hover {
	background: color-mix(in srgb, currentColor 10%, transparent);
}
button.details:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(var(--office-focus-offset) / 2);
}
.details-panel {
	position: absolute;
	inset-inline-end: var(--office-space-4);
	top: 100%;
	z-index: var(--office-z-popover);
	box-sizing: border-box;
	width: min(24rem, calc(100% - 2 * var(--office-space-4)));
	padding: var(--office-space-3) var(--office-space-4);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-popover);
	color: var(--office-popover-foreground);
	box-shadow: var(--office-shadow-lg);
	font: var(--office-font-size-sm) / 1.4 var(--office-font);
}
.details-panel[hidden] {
	display: none;
}
.details-panel h3 {
	margin: 0 0 var(--office-space-2);
	font-size: var(--office-font-size);
	font-weight: 600;
}
.details-panel p,
.details-panel ul {
	margin: 0 0 var(--office-space-2);
}
.details-panel ul {
	padding-inline-start: var(--office-space-5);
}
.details-panel code {
	font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
}
.publisher {
	color: var(--office-muted-foreground);
}
@media (pointer: coarse) {
	button.details {
		min-height: var(--office-target-size-touch);
	}
}
@media (forced-colors: active) {
	button.details {
		color: ButtonText;
	}
	.details-panel {
		border-color: CanvasText;
		background: Canvas;
		color: CanvasText;
	}
	button.details:focus-visible {
		outline-color: Highlight;
	}
}
`,wr={enable:"office-vba-trust-enable",dismiss:"office-vba-trust-dismiss",details:"office-vba-trust-details"};function nm(t,e){let r=e("dismissMacroWarning");switch(t.kind){case"signed-untrusted":return{kind:"security",title:e("securityWarning"),message:t.message??(t.publisher?e("trustSigned",{publisher:t.publisher}):e("trustSignedUnknown")),actionLabel:e("enableContent"),closeLabel:r};case"suspicious":return{kind:"risk",title:e("securityRisk"),message:t.message??e("trustSuspicious"),closeLabel:r};case"internet":return{kind:"risk",title:e("securityRisk"),message:t.message??e("trustInternet"),closeLabel:r};default:return{kind:"security",title:e("securityWarning"),message:t.message??e("trustDisabled"),actionLabel:e("enableContent"),closeLabel:r}}}var Kr,om=(Kr=class extends Rr{constructor(){super(),this.model={kind:"disabled"},this.locale="",this.strings=null,this.detailsOpen=!1}focusConsent(){var t,e,r;(r=((e=(t=this.renderRoot.querySelector("office-ui-message-bar"))==null?void 0:t.shadowRoot)==null?void 0:e.querySelector("button.action"))??this.renderRoot.querySelector("button.details"))==null||r.focus()}toggleDetails(t=!this.detailsOpen){var e;t!==this.detailsOpen&&(this.detailsOpen=t,this.fire(wr.details,{open:t}),t||((e=this.renderRoot.querySelector("button.details"))==null||e.focus()))}onRequest(t){t.stopPropagation();let{id:e}=t.detail;e==="action"&&this.model.kind!=="suspicious"&&this.model.kind!=="internet"?this.fire(wr.enable,{model:this.model}):e==="close"&&this.fire(wr.dismiss,{model:this.model})}onKey(t){t.key==="Escape"&&this.detailsOpen&&(t.preventDefault(),t.stopPropagation(),this.toggleDetails(!1))}willUpdate(t){this.setAttribute("data-kind",this.model.kind),t.has("model")&&t.get("model")!==void 0&&(this.detailsOpen=!1)}render(){let t=Vt(nt(this.locale,this.strings)),e=this.model.autoExec??[];return A`<office-ui-message-bar
				.state=${nm(this.model,t)}
				@office-message-bar-request=${this.onRequest}
				@keydown=${this.onKey}
				><button
					type="button"
					class="details"
					aria-expanded=${this.detailsOpen?"true":"false"}
					aria-controls="details"
					@click=${()=>this.toggleDetails()}
					>${t("details")}</button
				></office-ui-message-bar
			><section
				@keydown=${this.onKey}
				id="details"
				class="details-panel"
				aria-labelledby="details-title"
				?hidden=${!this.detailsOpen}
				><h3 id="details-title">${t("autoExecTitle")}</h3>${e.length?A`<p>${t("autoExecIntro")}</p
								><ul
									>${e.map(r=>A`<li><code>${r}</code></li>`)}</ul
								>`:A`<p>${t("autoExecNone")}</p>`}${this.model.publisher?A`<p class="publisher">${this.model.publisher}</p>`:P}</section
			>`}},g(Kr,"styles",ar(rm)),g(Kr,"properties",{model:{attribute:!1},locale:{type:String},strings:{attribute:!1},detailsOpen:{attribute:!1}}),Kr),im=Rt("office-ui-vba-trust-bar",()=>om,[mu]);function sm(t,e){return is({tag:"office-ui-vba-msgbox",define:nu,host:t,...e.signal?{signal:e.signal}:{},fallback:0,result:r=>r.button??0,configure:r=>{let n=r;n.buttons=e.buttons??0,n.locale=e.locale??"",n.strings=e.strings??null,n.heading=e.title??"",n.message=e.prompt}})}function am(t,e){return is({tag:"office-ui-vba-inputbox",define:tu,host:t,...e.signal?{signal:e.signal}:{},fallback:{cancelled:!0,value:""},result:r=>({cancelled:!r.confirmed,value:r.value}),configure:r=>{let n=r;n.locale=e.locale??"",n.strings=e.strings??null,n.heading=e.title||nt(e.locale,e.strings).defaultTitle,n.message=e.prompt,n.value=e.defaultValue??""}})}function um(t){zp(t),im(t),nu(t),tu(t),eu(t),Ha(t),Pp(t)}function cm(t,e){let r=t.replace(/(\r\n)+$/,""),n=r?`${r}\r
\r
`:"";return{code:`${n}Sub ${e}()\r
\r
End Sub\r
`,line:n.split(`\r
`).length+1}}var lm=/^\s*End\s+Sub\b/i;function dm(t,e){let r=t.split(`\r
`),n=e-1;if(n<0||n>=r.length)return t;let o=n;for(;o<r.length&&!lm.test(r[o]??"");)o++;return o>=r.length?t:(o+1<r.length&&(r[o+1]??"").trim()===""&&o+2<r.length&&o++,r.splice(n,o-n+1),r.join(`\r
`))}var hm={"0{00020819-0000-0000-c000-000000000046}":"Workbook","0{00020820-0000-0000-c000-000000000046}":"Worksheet","0{00020821-0000-0000-c000-000000000046}":"Chart"};function ou(t,e){if(e.kind==="document"){if(t==="excel"){let r=bn(e.source).attributes.find(o=>o.name.toLowerCase()==="vb_base");return r&&hm[r.value.toLowerCase()]||(e.name.toLowerCase()==="thisworkbook"?"Workbook":"Worksheet")}if(t==="word"||t==="visio")return"Document"}}var fm={excel:{cls:"Workbook",event:"Open"},word:{cls:"Document",event:"Open"},visio:{cls:"Document",event:"DocumentOpened"},powerpoint:void 0},pm={excel:["auto_open"],word:["autoopen"],visio:[],powerpoint:[]};function iu(t,e){let r=fm[t],n=new Map(e.runnableModules().map(s=>[s.name,s])),o=[],i=[];for(let{module:s,procedure:a}of e.autoExecProcedures()){let u=a.autoExec,c=n.get(s);if(!u||!c)continue;let d=`${s}.${a.name}`;if(u.kind==="document-event"&&r)ou(t,c)===r.cls&&u.object.toLowerCase()===r.cls.toLowerCase()&&u.event.toLowerCase()===r.event.toLowerCase()&&o.push({kind:"event",module:s,event:r.event,label:d});else if(u.kind==="auto-macro"&&c.kind==="standard"){let f=u.event.toLowerCase();(pm[t].includes(f)||t==="word"&&f==="main"&&u.object.toLowerCase()==="autoopen")&&i.push({kind:"macro",name:d,label:d})}}return[...o,...i]}function mm(t,e,r){switch(t.status){case"none":return null;case"untrusted":return{kind:"suspicious",message:r("projectUntrusted")};case"unreadable":return{kind:"suspicious",message:r("projectUnreadable")};default:{let n=iu(e,t.project).map(o=>o.label);return{kind:t.project.signature.signed?"signed-untrusted":"disabled",autoExec:n}}}}var $t,be,It,Zt,Pt,gr,rs,gm=(rs=class{constructor(t){B(this,Pt);B(this,$t);B(this,be,null);B(this,It,null);B(this,Zt,-1);k(this,$t,t)}get busy(){var t;return!!((t=l(this,be))!=null&&t.busy)}async load(t,e){var c,d,f;if(e===l(this,Zt))return null;this.dispose();let r=h(this,Pt,gr).call(this),n=l(this,It),o=await((d=(c=l(this,$t)).officeHost)==null?void 0:d.call(c));if(l(this,be)!==r)return null;let i=o==null?void 0:o(n),s=[],a=t.runnableModules();for(let p of a){let m=ou(l(this,$t).product,p);if(!m)continue;n.classes().some(E=>E.name===m)||n.defineClass({name:m,members:[]});let b=((f=i==null?void 0:i.documentObject)==null?void 0:f.call(i,p.name,m))??n.add(m,{});s.push({module:p.name,object:b})}let u=await r.load({modules:a.map(p=>({name:p.name,kind:p.kind,source:p.source})),documentObjects:s,...i&&{globals:i.globals},...(i==null?void 0:i.globalObject)&&{globalObject:i.globalObject},projectName:t.name});return l(this,be)===r&&k(this,Zt,e),u}run(t){return h(this,Pt,gr).call(this).run(t)}fireEvent(t,e){return h(this,Pt,gr).call(this).fireEvent(t,e)}immediate(t){return h(this,Pt,gr).call(this).immediate(t)}async reset(){var t;await((t=l(this,be))==null?void 0:t.reset())}cancel(){var t;(t=l(this,be))==null||t.cancel()}dispose(){var t;(t=l(this,be))==null||t.dispose(),k(this,be,null),k(this,It,null),k(this,Zt,-1)}},$t=new WeakMap,be=new WeakMap,It=new WeakMap,Zt=new WeakMap,Pt=new WeakSet,gr=function(){if(l(this,be))return l(this,be);let t=l(this,$t);return k(this,It,new vu),k(this,be,new Eu({start:t.start??(()=>Du()),objects:l(this,It),...t.limits?{limits:t.limits}:{},debug:t.debug,ui:{msgBox:(e,r,n,o)=>sm(t.dialogHost(),{prompt:e,buttons:r,title:n||t.appName,locale:t.locale(),signal:o}),inputBox:async(e,r,n,o)=>{let i=await am(t.dialogHost(),{prompt:e,title:r||t.appName,defaultValue:n,locale:t.locale(),signal:o});return i.cancelled?null:i.value}}})),l(this,be)},rs),bm={excel:"groupObjectsExcel",word:"groupObjectsWord",powerpoint:"groupObjectsPowerPoint",visio:"groupObjectsVisio"};function Cm(t,e,r){return{macros:((t==null?void 0:t.macros())??[]).map(n=>({name:n.name,qualifiedName:n.qualifiedName,module:n.module})),scopes:[{id:"document",label:r}],scope:"document",canRun:e.canRun,canEdit:e.canEdit,hasOptions:!1,...e.runReason?{disabledReason:e.runReason}:{},...e.editReason?{editDisabledReason:e.editReason}:{}}}var vm=t=>{var e;return((e=t.match(/\r\n|\r|\n/g))==null?void 0:e.length)??0};function Em(t,e){return t.procedures(e).map(r=>{var n;return{name:r.name,line:r.line,kind:r.kind,...((n=r.autoExec)==null?void 0:n.kind)==="document-event"?{object:r.autoExec.object}:{}}})}function xm(t,e){let r=new Map;for(let n of t){let o=n.line-e(n.module);if(o<1)continue;let i=r.get(n.module.toLowerCase())??[];i.push({message:n.message,line:o,column:n.column,severity:n.severity}),r.set(n.module.toLowerCase(),i)}return r}function Bm(t,e,r,n,o,i=new Map){let s=[{kind:"document",label:o(bm[e])},{kind:"form",label:o("groupForms")},{kind:"standard",label:o("groupModules")},{kind:"class",label:o("groupClassModules")}];return t?t.locked?{name:t.name,document:n,groups:s,modules:[],locked:!0}:{name:t.name,document:n,groups:s,modules:t.modules().map(a=>({id:a.name,name:a.name,kind:a.kind,source:a.code,procedures:Em(t,a.name),diagnostics:i.get(a.name.toLowerCase())??[]})),...r.canEdit?{}:{readOnly:!0,readOnlyReason:r.editReason??""}}:{name:"VBAProject",document:n,groups:s,modules:[],...r.canEdit?{}:{readOnly:!0,readOnlyReason:r.editReason??""}}}var de,dt,Be,De,ne,Ze,Qt,er,he,tr,ht,oe,Z,v,me,z,cn,ln,br,Bt,su,au,xo,uu,wt,Cr,dn,Bo,ns,Fm=(ns=class{constructor(t){B(this,v);g(this,"options");B(this,de);B(this,dt,new AbortController);B(this,Be,{status:"none"});B(this,De,!1);B(this,ne,!1);B(this,Ze,!1);B(this,Qt,!1);B(this,er,!1);B(this,he,0);B(this,tr,new Map);B(this,ht,new Map);B(this,oe);B(this,Z);var e;this.options=t,um((e=t.dialogs.ownerDocument.defaultView)==null?void 0:e.customElements),k(this,de,new gm({product:t.product,appName:t.appName,dialogHost:()=>t.dialogs,locale:t.locale,debug:r=>{var n;return(n=l(this,Z))==null?void 0:n.appendImmediate(r)},...t.startWorker?{start:t.startWorker}:{},...t.officeHost?{officeHost:t.officeHost}:{}}))}load(t,e){return this.loadResult(()=>Kh(t,e))}async loadResult(t){k(this,Qt,!0),k(this,De,!1),k(this,er,!1),k(this,Be,{status:"none"}),h(this,v,ln).call(this),l(this,de).dispose();let e=++We(this,he)._;try{let r=await t();if(l(this,ne)||e!==l(this,he)||r.status==="ok"&&r.project.host!==this.options.product)return;k(this,Be,r),h(this,v,br).call(this)}finally{e===l(this,he)&&(k(this,Qt,!1),this.refresh())}}block(){k(this,De,!1),l(this,de).dispose(),k(this,Be,{status:"untrusted",suspicion:[],message:l(this,v,z).call(this,"projectUntrusted")}),h(this,v,br).call(this),this.refresh()}openMacros(){l(this,ne)||(l(this,oe)??k(this,oe,h(this,v,au).call(this)),this.refresh(),l(this,oe).isConnected||this.options.dialogs.append(l(this,oe)),l(this,oe).open=!0,h(this,v,Bt).call(this,l(this,oe)))}openEditor(t,e){l(this,ne)||(l(this,Z)??k(this,Z,h(this,v,uu).call(this)),this.refresh(),l(this,Z).isConnected||this.options.dialogs.append(l(this,Z)),h(this,v,Bt).call(this,l(this,Z)),t&&l(this,Z).openModule(t,e))}refresh(){let t=l(this,v,cn),e=this.options.fileName();l(this,oe)&&(l(this,oe).locale=this.options.locale(),l(this,oe).model=Cm(l(this,v,me),t,e)),l(this,Z)&&(l(this,Z).locale=this.options.locale(),l(this,Z).project=Bm(l(this,v,me),this.options.product,t,e,l(this,v,z),l(this,tr)),l(this,Z).running=l(this,Ze),l(this,Z).note=this.options.officeHost?"":l(this,v,z).call(this,"sessionNote"),l(this,Z).immediateDisabledReason=t.runReason??"")}async save(t,e,r=!1){let n=l(this,v,me),o={bytes:t,changed:!1,notices:[]};if(!(n!=null&&n.changed)||l(this,ne))return o;let i=l(this,he),s=await Jh(t,n,e);if(l(this,ne)||i!==l(this,he))throw new Error("The VBA project changed while saving.");let a=s.extension,u=s.notices.some(({code:c})=>c==="made-macro-enabled");if(!r&&a&&u&&!await h(this,v,Bo).call(this,a,i))return o;for(let c of s.notices)!r&&c.code==="signatures-removed"&&this.options.onNotice(l(this,v,z).call(this,"noticeSignaturesRemoved"));return s}async preparePresentationSave(t,e){let r=l(this,v,me);if(!(r!=null&&r.changed)||l(this,ne))return;let n=l(this,he);if(!(!t&&!e&&!await h(this,v,Bo).call(this,"pptm",n)))return!e&&r.signaturesWillBeRemoved&&this.options.onNotice(l(this,v,z).call(this,"noticeSignaturesRemoved")),r.toBytes()}macroSecurity(){h(this,v,br).call(this),Oo({host:this.options.dialogs,title:l(this,v,z).call(this,"securityTitle"),message:l(this,v,z).call(this,"securityOn")})}dispose(){var t,e;k(this,ne,!0),l(this,dt).abort(),l(this,de).dispose(),h(this,v,ln).call(this),(t=l(this,oe))==null||t.remove(),(e=l(this,Z))==null||e.remove()}},de=new WeakMap,dt=new WeakMap,Be=new WeakMap,De=new WeakMap,ne=new WeakMap,Ze=new WeakMap,Qt=new WeakMap,er=new WeakMap,he=new WeakMap,tr=new WeakMap,ht=new WeakMap,oe=new WeakMap,Z=new WeakMap,v=new WeakSet,me=function(){return l(this,Be).status==="ok"?l(this,Be).project:null},z=function(){return Vt(nt(this.options.locale()))},cn=function(){let t=l(this,v,me),e=l(this,Be).status==="untrusted"?l(this,v,z).call(this,"projectUntrusted"):l(this,Be).status==="unreadable"?l(this,v,z).call(this,"projectUnreadable"):null;return{canRun:!!t&&l(this,De)&&!l(this,Ze),canEdit:!e&&!(t!=null&&t.locked)&&!this.options.readOnly()&&!l(this,Ze)&&!l(this,Qt),...l(this,De)?{}:{runReason:e??l(this,v,z).call(this,t?"enableToRun":"macrosDisabled")},...t!=null&&t.locked?{editReason:l(this,v,z).call(this,"projectLocked")}:e?{editReason:e}:{}}},ln=function(){for(let t of l(this,ht).values())t.remove();l(this,ht).clear()},br=function(){var t,e;h(this,v,Bt).call(this,this.options.notices),(t=l(this,Z))!=null&&t.isConnected&&h(this,v,Bt).call(this,l(this,Z)),(e=l(this,oe))!=null&&e.open&&h(this,v,Bt).call(this,l(this,oe))},Bt=function(t){if(l(this,De))return;let e=mm(l(this,Be),this.options.product,l(this,v,z));if(!e)return;let r=l(this,ht).get(t)??h(this,v,su).call(this,t);return l(this,ht).set(t,r),r.model=e,r.locale=this.options.locale(),r.parentElement!==t&&t.append(r),r},su=function(t){let e=this.options.notices.ownerDocument.createElement("office-ui-vba-trust-bar");t!==this.options.notices&&(e.slot="macro-trust");let r=l(this,dt).signal,n=()=>{var o;t===l(this,Z)&&((o=l(this,Z).codePane)==null||o.focusCode()),t===l(this,oe)&&l(this,oe).focusName()};return e.addEventListener(wr.enable,()=>{let o=l(this,v,me);if(!o||l(this,De)||l(this,ne)||!e.isConnected||l(this,ht).get(t)!==e||t===l(this,oe)&&!l(this,oe).open)return;let i=l(this,he);k(this,De,!0),h(this,v,ln).call(this),this.refresh(),n();let s=iu(this.options.product,o);s.length&&h(this,v,Cr).call(this,async()=>{for(let a of s){if(l(this,ne)||i!==l(this,he))return;let u=a.kind==="event"?await l(this,de).fireEvent(a.module,a.event):await l(this,de).run(a.name);if(!u.ok)return u}})},{signal:r}),e.addEventListener(wr.dismiss,()=>{e.remove(),n()},{signal:r}),e},au=function(){let t=this.options.dialogs.ownerDocument.createElement("office-ui-vba-macros-dialog"),e=l(this,dt).signal,r=n=>n.detail;return t.addEventListener(Qe.run,n=>{let o=r(n).macro;o&&h(this,v,Cr).call(this,()=>l(this,de).run(o.qualifiedName))},{signal:e}),t.addEventListener(Qe.edit,n=>{var s;let o=r(n).macro;if(!o)return;let i=(s=l(this,v,me))==null?void 0:s.macros().find(a=>a.qualifiedName===o.qualifiedName);i&&this.openEditor(i.module,h(this,v,xo).call(this,i.module,i.procedure))},{signal:e}),t.addEventListener(Qe.create,n=>{let o=r(n).name;Ya(o)&&h(this,v,wt).call(this,i=>{let s=i.modules().find(u=>u.kind==="standard"&&!u.readOnly)??i.addModule("standard");if(i.procedures(s.name).some(u=>u.name.toLowerCase()===o.toLowerCase()))return;let a=cm(s.code,o);i.setModuleCode(s.name,a.code),this.openEditor(s.name,a.line)})},{signal:e}),t.addEventListener(Qe.delete,n=>{var u,c;let o=r(n).macro,i=(u=l(this,v,me))==null?void 0:u.macros().find(d=>d.qualifiedName===(o==null?void 0:o.qualifiedName));if(!i)return;let s=h(this,v,xo).call(this,i.module,i.procedure),a=(c=l(this,v,me))==null?void 0:c.modules().find(d=>d.name===i.module);a&&s&&h(this,v,wt).call(this,d=>d.setModuleCode(a.name,dm(a.code,s)))},{signal:e}),t},xo=function(t,e){var r,n;return(n=(r=l(this,v,me))==null?void 0:r.procedures(t).find(o=>o.name===e))==null?void 0:n.line},uu=function(){let t=this.options.dialogs.ownerDocument.createElement("office-ui-vba-editor");t.modal=!0,t.highlighter=Tl;let e=l(this,dt).signal,r=(n,o)=>{t.addEventListener(n,i=>o(i.detail),{signal:e})};return r(ie.sourceChange,({module:n,source:o})=>h(this,v,wt).call(this,i=>i.setModuleCode(n,o))),r(ie.insert,({kind:n})=>h(this,v,wt).call(this,o=>this.openEditor(o.addModule(n).name))),r(ie.remove,({module:n})=>h(this,v,wt).call(this,o=>o.removeModule(n))),r(ie.rename,({module:n,name:o})=>h(this,v,wt).call(this,i=>{i.renameModule(n,o),this.openEditor(o)})),r(ie.run,({module:n,procedure:o})=>{var i;if(!l(this,De)&&l(this,v,me)){(i=h(this,v,Bt).call(this,t))==null||i.focusConsent();return}o?h(this,v,Cr).call(this,()=>l(this,de).run(`${n}.${o}`)):this.openMacros()}),r(ie.immediate,({text:n})=>{h(this,v,Cr).call(this,()=>l(this,de).immediate(n))}),r(ie.reset,()=>{l(this,Ze)?l(this,de).cancel():l(this,De)&&l(this,de).reset().catch(n=>h(this,v,dn).call(this,n))}),r(ie.close,()=>t.remove()),t},wt=function(t){var e,r;if(!(!l(this,v,cn).canEdit||l(this,ne)))try{let n=l(this,v,me),o=(r=(e=this.options).documentModules)==null?void 0:r.call(e),i=n??Gh(this.options.product,o?{documentModules:o}:{});k(this,Be,{status:"ok",project:i});try{t(i)}catch(s){throw n||k(this,Be,{status:"none"}),s}k(this,tr,new Map),We(this,he)._++,h(this,v,br).call(this),this.options.onChange()}catch(n){h(this,v,dn).call(this,n)}finally{this.refresh()}},Cr=async function(t){let e=l(this,v,me);if(!e||!l(this,v,cn).canRun||l(this,ne))return;let r=l(this,he);k(this,Ze,!0),this.refresh();try{let n=await l(this,de).load(e,r);if(l(this,ne)||l(this,he)!==r)return;if(n){let i=new Map(e.runnableModules().map(s=>[s.name.toLowerCase(),vm(bn(s.source).header)]));k(this,tr,xm(n.diagnostics,s=>i.get(s.toLowerCase())??0))}let o=await t();if(o&&!o.ok&&o.status!=="cancel"&&!l(this,ne)){let i=o.error,s=(i==null?void 0:i.description)??o.message??o.status,a=o.status==="compile"?l(this,v,z).call(this,"compileError",{description:s}):i?l(this,v,z).call(this,"runtimeError",{number:i.number,description:s}):l(this,v,z).call(this,"runStopped",{message:s});await Oo({host:this.options.dialogs,title:l(this,v,z).call(this,"errorTitle"),message:a})}}catch(n){h(this,v,dn).call(this,n)}finally{k(this,Ze,!1),this.refresh()}},dn=function(t){l(this,ne)||this.options.onNotice(l(this,v,z).call(this,"editFailed",{message:t instanceof Error?t.message:String(t)}))},Bo=async function(t,e){if(!l(this,er)){let r=await wo({host:this.options.dialogs.ownerDocument,signal:l(this,dt).signal,title:l(this,v,z).call(this,"saveMacrosTitle"),message:l(this,v,z).call(this,"saveMacrosMessage",{extension:t}),confirmLabel:l(this,v,z).call(this,"yes"),cancelLabel:l(this,v,z).call(this,"no")});if(l(this,ne)||e!==l(this,he))throw new Error("The VBA project changed while saving.");if(!r)return this.options.onNotice(l(this,v,z).call(this,"noticeMacrosDropped")),!1;k(this,er,!0),this.options.onNotice(l(this,v,z).call(this,"noticeMacroEnabled",{extension:t}))}return!0},ns);export{Fm as VbaDocumentSession};
