var U=Object.defineProperty;var $=e=>{throw TypeError(e)};var q=(e,t,i)=>t in e?U(e,t,{enumerable:!0,configurable:!0,writable:!0,value:i}):e[t]=i;var o=(e,t,i)=>q(e,typeof t!="symbol"?t+"":t,i),S=(e,t,i)=>t.has(e)||$("Cannot "+i);var s=(e,t,i)=>(S(e,t,"read from private field"),i?i.call(e):t.get(e)),u=(e,t,i)=>t.has(e)?$("Cannot add the same private member more than once"):t instanceof WeakSet?t.add(e):t.set(e,i),n=(e,t,i,r)=>(S(e,t,"write to private field"),r?r.call(e,i):t.set(e,i),i);import{A as I}from"./add-ins-dialog-JEYDMXTD-B97ZsPAg.js";import{b_ as C,b$ as L,c0 as O,c1 as _,c2 as W,c3 as H}from"./ribbon-tab-cue-X3TCVZSJ-BgTOfe7J.js";import"./index-CyMnUluz.js";var N="ooxml-office-add-in:1",j={word:"Word",excel:"Excel",powerpoint:"PowerPoint"},V=new Set(["Document.Read.User","Document.ReadAll.User","Document.ReadWrite.User"]),F=new Set(["Document.Write.User","Document.ReadWrite.User"]);function X(e){if(!e||typeof e!="object"||!("id"in e)||typeof e.id!="number"||!Number.isSafeInteger(e.id)||e.id<1||!("method"in e)||typeof e.method!="string"||e.method.length>64)return;let t=e.id,i=e.method;if(i==="setSelectedDataAsync")return!("value"in e)||typeof e.value!="string"||e.value.length>32768?void 0:{id:t,method:i,value:e.value};if(!("value"in e))return{id:t,method:i}}function G(e,t,i){switch(e.method){case"getSelectedDataAsync":{if(!t.some(a=>V.has(a)))return{error:"This add-in has no permission to read the selection."};let r=i==null?void 0:i.readText();return r!==void 0&&r.length<=32768?{value:r}:{error:"Text selection is unavailable or exceeds the size limit."}}case"setSelectedDataAsync":return t.some(r=>F.has(r))?e.value!==void 0&&(i!=null&&i.writeText(e.value))?{value:null}:{error:"The current selection cannot be edited as text."}:{error:"This add-in has no permission to change the selection."};default:return{error:"This Office.js operation is unsupported."}}}function B(e,t){let i=e.data;return!!t&&e.source===t&&e.origin==="null"&&e.ports.length===1&&!!i&&typeof i=="object"&&"protocol"in i&&i.protocol===N&&"kind"in i&&i.kind==="connect"}var f,M,J=(M=class{constructor(e,t){o(this,"host");o(this,"update");o(this,"value",320);o(this,"min",180);o(this,"max",640);u(this,f);o(this,"key",e=>{let t=this.direction(),i=e.key==="Home"?this.min:e.key==="End"?this.max:e.key==="ArrowLeft"?this.value-16*t:e.key==="ArrowRight"?this.value+16*t:void 0;i!==void 0&&(e.preventDefault(),e.stopPropagation(),this.resize(i))});o(this,"press",e=>{e.button!==0||!(e.currentTarget instanceof HTMLElement)||(e.currentTarget.focus(),e.currentTarget.setPointerCapture(e.pointerId),n(this,f,{width:this.value,start:e.clientX,direction:this.direction()}))});o(this,"move",e=>{let t=s(this,f);t&&this.resize(t.width+(e.clientX-t.start)*t.direction)});o(this,"release",()=>{n(this,f,void 0)});this.host=e,this.update=t}layout(){var t;let e=(t=this.host.parentElement)==null?void 0:t.clientWidth;e&&(this.max=Math.min(640,e-Math.min(320,Math.floor(e/2))),this.min=Math.min(180,this.max)),this.resize(this.value)}resize(e){this.value=Math.min(this.max,Math.max(this.min,Math.round(e))),this.host.style.setProperty("--add-in-pane-width",`${this.value}px`),this.update()}direction(){var e;return((e=this.host.ownerDocument.defaultView)==null?void 0:e.getComputedStyle(this.host).direction)==="rtl"?1:-1}},f=new WeakMap,M),K=`:host {
	display: flex;
	order: 2;
	flex: 0 0 var(--add-in-pane-width, 320px);
	min-inline-size: 0;
	min-block-size: 0;
	box-sizing: border-box;
}
.resize {
	flex: 0 0 8px;
	border-inline-end: 1px solid var(--office-border);
	cursor: col-resize;
	touch-action: none;
	background: var(--office-background);
}
.resize:hover,
.resize:focus-visible {
	background: var(--office-accent);
}
.resize:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: calc(-1 * var(--office-focus-width));
}
office-ui-task-pane {
	flex: 1;
}
office-ui-task-pane::part(body) {
	display: flex;
	flex-direction: column;
	padding: 0;
}
[role='status'] {
	padding-inline: var(--office-space-3);
}
iframe {
	flex: 1;
	width: 100%;
	min-height: 0;
	border: 0;
}
`,A,m,y,l,p,v,h,Q=(A=class extends O{constructor(){super(...arguments);u(this,m);u(this,y);u(this,l,"");u(this,p,new J(this,()=>this.requestUpdate()));u(this,v);u(this,h)}show(t){n(this,m,t);let i=this.ownerDocument.defaultView;if(!i)return;let r=this.parentElement;r&&i.ResizeObserver&&(n(this,v,new i.ResizeObserver(()=>s(this,p).layout())),s(this,v).observe(r)),s(this,p).layout();let a=this.ownerDocument.createElement("iframe");a.title=t.name,a.setAttribute("sandbox","allow-scripts"),a.setAttribute("allow","camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; payment 'none'; usb 'none'"),a.referrerPolicy="no-referrer",a.setAttribute("credentialless",""),a.hidden=!0;let d,b=!1,w=0,D=0,k=()=>i.removeEventListener("message",z),E=i.setTimeout(()=>{k(),a.remove(),n(this,l,t.t("The add-in did not connect to this editor.")),this.requestUpdate()},1e4),z=c=>{if(!t.active()||!B(c,a.contentWindow)||(d=c.ports[0],!d))return;k(),i.clearTimeout(E);let x=d;x.onmessage=P=>{let g=X(P.data);if(!g||g.id<=D||!this.isConnected)return;D=g.id;let T;try{T=t.active()?++w<=256?G(g,t.permissions,t.selection):{error:"This task pane reached its request limit. Reopen it to continue."}:{error:"This add-in no longer has permission to run."}}catch{T={error:"The editor could not handle this selection request."}}x.postMessage({id:g.id,...T}),w>256&&x.close()},x.postMessage({kind:"ready",host:j[t.product],hasSelection:!!t.selection}),a.hidden=!1,n(this,l,""),this.requestUpdate()},R=()=>{t.active()||(this.remove(),t.restoreFocus())};for(let c of t.scopes)c.addEventListener(I,R);n(this,h,()=>{k();for(let c of t.scopes)c.removeEventListener(I,R);i.clearTimeout(E),d==null||d.close(),a.remove()}),a.addEventListener("load",()=>{var c;b&&((c=s(this,h))==null||c.call(this),n(this,h,void 0),n(this,l,t.t("The add-in navigated away and was disconnected.")),this.requestUpdate()),b=!0}),i.addEventListener("message",z),n(this,l,t.t("Loading add-ins…")),a.src=t.url.href,n(this,y,a),this.requestUpdate()}connectedCallback(){super.connectedCallback(),s(this,m)&&!s(this,h)&&this.remove()}disconnectedCallback(){var t,i;(t=s(this,v))==null||t.disconnect(),(i=s(this,h))==null||i.call(this),n(this,h,void 0),super.disconnectedCallback()}render(){let t=s(this,m);if(!t)return W;let i=()=>{this.remove(),t.restoreFocus()},r=s(this,p);return H`<div
				class="resize"
				role="separator"
				tabindex="0"
				aria-label=${t.t("Resize add-in pane")}
				aria-controls="add-in-content"
				aria-orientation="vertical"
				aria-valuemin=${r.min}
				aria-valuemax=${r.max}
				aria-valuenow=${r.value}
				@keydown=${r.key}
				@pointerdown=${r.press}
				@pointermove=${r.move}
				@lostpointercapture=${r.release}
			></div
			><office-ui-task-pane
				id="add-in-content"
				.label=${t.name}
				.closeLabel=${t.t("Close")}
				@office-pane-close=${i}
			>
				<p role="status" ?hidden=${!s(this,l)}>${s(this,l)}</p>
				${s(this,y)}
			</office-ui-task-pane>`}},m=new WeakMap,y=new WeakMap,l=new WeakMap,p=new WeakMap,v=new WeakMap,h=new WeakMap,o(A,"styles",_(K)),A),Y=C("office-ui-add-in-pane",()=>Q,[L]);function re(e,t){var a,d,b,w;Y((a=e.ownerDocument.defaultView)==null?void 0:a.customElements),(d=e.querySelector("office-ui-add-in-pane"))==null||d.remove();let i=e.querySelector('[data-office-add-in-dock], [data-pptx-chrome="body"]')??e,r=e.ownerDocument.createElement("office-ui-add-in-pane");!("show"in r)||typeof r.show!="function"||(r.dataset.addInId=t.id,i.append(r),r.show(t),(w=(b=r.shadowRoot)==null?void 0:b.querySelector("office-ui-task-pane"))==null||w.focusHeading())}export{re as openAddInPane};
