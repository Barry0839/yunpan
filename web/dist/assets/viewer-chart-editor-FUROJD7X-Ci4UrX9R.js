var U=Object.defineProperty;var I=i=>{throw TypeError(i)};var V=(i,e,t)=>e in i?U(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var p=(i,e,t)=>V(i,typeof e!="symbol"?e+"":e,t),P=(i,e,t)=>e.has(i)||I("Cannot "+t);var h=(i,e,t)=>(P(i,e,"read from private field"),t?t.call(i):e.get(i)),m=(i,e,t)=>e.has(i)?I("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(i):e.set(i,t),d=(i,e,t,a)=>(P(i,e,"write to private field"),a?a.call(i,t):e.set(i,t),t),v=(i,e,t)=>(P(i,e,"access private method"),t);import{rasterizeSvg as H}from"./viewer-insert-chart-Z4GTNQG4-B6WzGO8N.js";import{b_ as W,c0 as j,c1 as G,c4 as Y,c5 as X,c6 as Z,c7 as J,c8 as Q,c9 as ee,ca as te,c3 as b,c2 as k,cb as ae,cc as ie,cd as re,ce as se,cf as oe,cg as he,ch as ne,ci as le,cj as ce,ck as de,cl as pe,cm as O,cn as ue,co as fe,cp as ge,cq as me,cr as ve}from"./ribbon-tab-cue-X3TCVZSJ-BgTOfe7J.js";import{bU as R,bV as be,bW as ye,bX as we,bY as Se,bZ as Ee}from"./embedded-chart-DFU_JLqh.js";import"./chunk-UJARNQTG-B6bATf01.js";import"./index-CyMnUluz.js";import"./chunk-FICDI4DQ-C8ZOiY3P.js";import"./xpath-runtime-CmnfBMG1.js";var xe={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};function Ce(i,e,t,a){return i>=0&&e>=0&&i<t&&e<a&&!(i===0&&e===0)}function _(i,e,[t,a],r,s){return Ce(i+t,e+a,r,s)?{row:i+t,col:e+a}:{row:i,col:e}}function $e(i,e,t,a,r,s){if(i.ctrlKey||i.metaKey||i.altKey)return{type:"native"};let n=xe[i.key];if(n)return e==="edit"?{type:"native"}:{type:"move",..._(t,a,n,r,s)};switch(i.key){case"F2":return{type:"edit"};case"Escape":return{type:"revert"};case"Enter":return{type:"move",..._(t,a,i.shiftKey?[-1,0]:[1,0],r,s)};case"Tab":{let o=_(t,a,i.shiftKey?[0,-1]:[0,1],r,s);return o.col===a?{type:"native"}:{type:"move",...o}}case"Backspace":case"Delete":return e==="ready"?{type:"typing"}:{type:"native"};default:return i.key.length===1&&e==="ready"?{type:"typing"}:{type:"native"}}}var z={heading:"Data",addCategory:"Add category",addSeries:"Add series",addCategoryShort:"Cat",addSeriesShort:"Series",removeCategory:"Remove category",removeSeries:"Remove series",categories:"Categories",seriesName:"Series {number}",categoryLabel:"Categories {number}",valueCell:"{name} value {number}",summary:"{series} series · {categories} categories",invalidNumber:"Enter a number"};function T(i,e){return i.replace(/\{\{?(\w+)\}?\}/g,(t,a)=>a in e?String(e[a]):t)}var De=`:host {
	display: flex;
	flex-direction: column;
	gap: var(--office-space-1-5);
	min-width: 0;
	font-family: var(--office-font);
	font-size: var(--office-font-size-xs);
	color: var(--office-foreground);
}
:host([hidden]),
[hidden] {
	display: none !important;
}
.head {
	display: flex;
	align-items: center;
	gap: var(--office-space-1-5);
}
.heading {
	font-weight: var(--office-font-weight-bold);
}
.actions {
	display: flex;
	gap: var(--office-space-1);
	margin-inline-start: auto;
}
.actions button {
	min-height: var(--office-control-height-xs);
	padding: 0 var(--office-space-1-5);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-sm);
	background: var(--office-surface);
	color: inherit;
	font: inherit;
	cursor: pointer;
}
.actions button:hover {
	background: var(--office-selected);
}
.summary,
.status {
	color: var(--office-muted-foreground);
}
.status:empty {
	display: none;
}
/* Wide sheets scroll inside the element; the pane around it never scrolls sideways. */
.scroll {
	overflow-x: auto;
}
table {
	width: 100%;
	border-collapse: collapse;
}
th,
td {
	min-width: calc(var(--office-space-4) * 4);
	padding: var(--office-space-px);
	border: var(--office-border-width) solid var(--office-border);
	font-weight: normal;
	text-align: start;
}
thead th,
th.category {
	background: var(--office-surface);
}
/* The category column stays in view while the value columns scroll. */
th.corner,
th.category {
	position: sticky;
	inset-inline-start: 0;
	z-index: 1;
}
.header {
	display: flex;
	align-items: center;
	gap: var(--office-space-0);
}
.cell {
	box-sizing: border-box;
	width: 100%;
	min-width: 0;
	height: var(--office-control-height-xs);
	padding: 0 var(--office-space-1);
	border: var(--office-border-width) solid transparent;
	border-radius: var(--office-radius-xs);
	background: transparent;
	color: inherit;
	font: inherit;
	outline: none;
}
td .cell {
	text-align: end;
	font-variant-numeric: tabular-nums;
}
.cell:focus {
	border-color: var(--office-accent);
	background: var(--office-background);
}
.cell:disabled {
	opacity: 0.6;
}
/* The cell of the chart part picked on the canvas. */
.cell.highlight {
	box-shadow: inset 0 0 0 var(--office-border-width) var(--office-accent);
}
.remove {
	flex: none;
	width: var(--office-icon-size-md);
	padding: 0;
	border: none;
	background: transparent;
	color: var(--office-muted-foreground);
	cursor: pointer;
}
.remove:hover {
	color: var(--office-danger);
}
@media (pointer: coarse), (max-width: 767px) {
	.actions button,
	.remove {
		min-width: var(--office-touch-target);
		min-height: var(--office-touch-target);
	}
}
`,Ae={categories:[],series:[]},L,Ne=(L=class extends j{constructor(){super();p(this,"text",z);p(this,"mode","ready");p(this,"invalid",!1);p(this,"highlightKey",null);p(this,"parse",e=>Y(e,this.language));this.data=Ae,this.highlight=null,this.disabled=!1,this.locale=""}get labels(){return this.text}set labels(e){this.text={...z,...e},this.requestUpdate("labels")}get language(){var e;return this.locale||((e=globalThis.navigator)==null?void 0:e.language)||void 0}cellText(e,t){var r,s;if(e===0)return((r=this.data.series[t-1])==null?void 0:r.name)??"";if(t===0)return this.data.categories[e-1]??"";let a=(s=this.data.series[t-1])==null?void 0:s.values[e-1];return typeof a=="number"?X(a,this.language):""}emitEdits(e){if(e.length===0||this.disabled)return;this.data=Z(this.data,e);let t={edits:e,data:this.data};this.fire("office-chart-data-change",t)}position(e){return{row:Number(e.dataset.row),col:Number(e.dataset.col)}}commit(e){let t=this.position(e);if(e.value===this.cellText(t.row,t.col))return;let a=J(t,e.value,this.parse);this.invalid=a===null,a&&this.emitEdits([a]),this.requestUpdate()}focusCell(e,t){let a=this.renderRoot.querySelector(`input[data-row="${e}"][data-col="${t}"]`);a==null||a.focus(),a==null||a.select()}onKeyDown(e){e.stopPropagation();let t=e.target,{row:a,col:r}=this.position(t),s=this.data.categories.length+1,n=this.data.series.length+1,o=$e(e,this.mode,a,r,s,n);if(o.type!=="native"){if(o.type==="typing"){this.mode="enter";return}e.preventDefault(),o.type==="edit"?(this.mode="edit",t.setSelectionRange(t.value.length,t.value.length)):o.type==="revert"?(t.value=this.cellText(a,r),this.mode="ready",this.invalid=!1,this.requestUpdate(),t.select()):(this.commit(t),this.focusCell(o.row,o.col))}}onFocus(e){this.mode="ready",e.target.select()}onPaste(e){var r;e.stopPropagation();let t=((r=e.clipboardData)==null?void 0:r.getData("text/plain"))??"";if(!/[\t\n\r]/.test(t.replace(/\r?\n$/,"")))return;e.preventDefault();let a=this.position(e.target);this.emitEdits(Q(this.data,a,ee(t),this.parse))}updated(){var a,r;let{highlight:e}=this,t=e?`${e.series}:${e.point??""}`:null;t!==null&&t!==this.highlightKey&&((r=(a=this.renderRoot.querySelector(".highlight"))==null?void 0:a.scrollIntoView)==null||r.call(a,{block:"nearest",inline:"nearest"})),this.highlightKey=t}cell(e,t,a,r){return b`<input
			type="text"
			class=${r?"cell highlight":"cell"}
			inputmode=${e>0&&t>0?"decimal":"text"}
			data-row=${e}
			data-col=${t}
			aria-label=${a}
			?disabled=${this.disabled}
			.value=${te(this.cellText(e,t))}
			@focus=${this.onFocus}
			@keydown=${this.onKeyDown}
			@change=${s=>this.commit(s.target)}
			@paste=${this.onPaste}
			@copy=${s=>s.stopPropagation()}
			@cut=${s=>s.stopPropagation()}
		/>`}removeButton(e,t){return b`<button
			type="button"
			class="remove"
			title=${e}
			aria-label=${e}
			@click=${()=>this.emitEdits([t])}
			>×</button
		>`}render(){let{categories:e,series:t}=this.data,a=this.text,r=!this.disabled,s=this.highlight;return b`<div class="head"
				><span class="heading">${a.heading}</span>${r?b`<span class="actions"
								><button
									type="button"
									data-action="add-category"
									title=${a.addCategory}
									aria-label=${a.addCategory}
									@click=${()=>this.emitEdits([{kind:"add-category"}])}
									>+ ${a.addCategoryShort}</button
								><button
									type="button"
									data-action="add-series"
									title=${a.addSeries}
									aria-label=${a.addSeries}
									@click=${()=>this.emitEdits([{kind:"add-series"}])}
									>+ ${a.addSeriesShort}</button
								></span
							>`:k}</div
			><div class="summary"
				>${T(a.summary,{series:t.length,categories:e.length})}</div
			><div class="scroll"
				><table role="grid" aria-label=${a.heading}
					><thead
						><tr
							><th class="corner" aria-label=${a.categories}></th>${t.map((n,o)=>b`<th
										><span class="header"
											>${this.cell(0,o+1,T(a.seriesName,{number:o+1}),(s==null?void 0:s.series)===o&&s.point===void 0)}${r&&t.length>1?this.removeButton(a.removeSeries,{kind:"remove-series",series:o}):k}</span
										></th
									>`)}</tr
						></thead
					><tbody
						>${e.map((n,o)=>b`<tr
									><th class="category"
										><span class="header"
											>${this.cell(o+1,0,T(a.categoryLabel,{number:o+1}),!1)}${r&&e.length>1?this.removeButton(a.removeCategory,{kind:"remove-category",category:o}):k}</span
										></th
									>${t.map((c,l)=>b`<td
												>${this.cell(o+1,l+1,T(a.valueCell,{name:c.name,number:o+1}),(s==null?void 0:s.series)===l&&s.point===o)}</td
											>`)}</tr
								>`)}</tbody
					></table
				></div
			><div class="status" role="status">${this.invalid?a.invalidNumber:""}</div>`}},p(L,"styles",G(De)),p(L,"properties",{data:{attribute:!1},highlight:{attribute:!1},disabled:{type:Boolean,reflect:!0},locale:{type:String}}),L),Te=W("office-ui-chart-data-sheet",()=>Ne);function Le(i,e){let t=ae(ie(i),{...e?{theme:e}:{},advanced:!0}),{axisOptions:a,seriesOptions:r,...s}=t;return{...s,element(n){let o=t.element(n);return{...o,support:{...o.support,secondaryAxis:!1}}}}}var F=640,q={width:320,height:200},Ke={data:"Edit Data",format:"Format Chart"},$,D,y,w,A,f,g,N,S,E,u,x,C,M,B,qe=(B=class{constructor(i,e,t=H,a=()=>{var r;return(r=i.querySelector("office-ui-ribbon"))==null?void 0:r.dataset.visioLocale}){m(this,u);p(this,"locale");p(this,"dialog");p(this,"sheet");p(this,"pane");p(this,"preview");p(this,"error");m(this,$);m(this,D);m(this,y,new Map);m(this,w);m(this,A);m(this,f);m(this,g);m(this,N);m(this,S);m(this,E,!1);var o;this.locale=a,d(this,$,e),d(this,D,t);let r=i.ownerDocument,s=(o=r.defaultView)==null?void 0:o.customElements;Te(s),re(s),this.dialog=r.createElement("office-ui-dialog"),this.dialog.className="chart-dialog chart-edit-dialog",this.sheet=r.createElement("office-ui-chart-data-sheet"),this.pane=r.createElement("office-ui-chart-format-pane"),this.pane.pictures=!0,this.preview=r.createElement("div"),this.preview.className="chart-edit-preview",this.preview.setAttribute("role","img"),this.preview.setAttribute("aria-label","Chart preview");let n=r.createElement("div");n.className="chart-edit-body",n.append(this.sheet,this.pane,this.preview),this.error=r.createElement("p"),this.error.setAttribute("role","alert"),this.dialog.append(n,this.error);for(let c of["Cancel","OK"]){let l=r.createElement("office-ui-button");l.slot="footer",l.setAttribute("label",c),l.setAttribute("command",`chart-edit-${c.toLowerCase()}`),l.addEventListener("office-command",()=>{l.disabled||(c==="Cancel"?this.dialog.close():v(this,u,M).call(this))}),h(this,y).set(c,l),this.dialog.append(l)}this.sheet.addEventListener("office-chart-data-change",c=>{let{edits:l}=c.detail;h(this,f)?v(this,u,x).call(this,se(h(this,f),l)):h(this,g)&&v(this,u,C).call(this,oe(h(this,g),l))}),this.pane.addEventListener("office-chart-format-target",c=>{this.pane.target=c.detail.target}),this.pane.addEventListener("office-chart-format-edit",c=>{let{intent:l}=c.detail;if(l)try{h(this,f)?v(this,u,x).call(this,he(h(this,f),l)):h(this,g)&&v(this,u,C).call(this,ne(h(this,g),l)),this.error.textContent=""}catch(K){this.error.textContent=K instanceof Error?K.message:String(K),v(this,u,x).call(this,h(this,f)),v(this,u,C).call(this,h(this,g))}}),this.pane.addEventListener("office-chart-format-close",()=>this.dialog.close()),i.append(this.dialog)}get space(){return h(this,f)}get chartExSpace(){return h(this,g)}get target(){return this.dialog.open?h(this,w):void 0}async open(i,e,t){let a=await R(t),r=await be(t),s=(r==null?void 0:r.partName)===(a==null?void 0:a.chart.partName)?r:void 0,n=s||!(a!=null&&a.chart.partName)?void 0:await ye(t,a.chart.partName),o=s??n;if(!o)return!1;let c=o.scheme;return d(this,S,{scheme:l=>Object.hasOwn(c,l)?c[l]:void 0}),d(this,w,e),d(this,A,t),this.pane.theme=h(this,S),this.pane.target="chartArea",this.sheet.hidden=i!=="data",this.pane.hidden=i!=="format",this.dialog.dataset.mode=i,this.dialog.setAttribute("heading",Ke[i]),this.error.textContent="",h(this,y).get("OK").disabled=!o.editable,d(this,f,void 0),d(this,g,void 0),d(this,N,n==null?void 0:n.partName),s?v(this,u,x).call(this,s.space):n&&v(this,u,C).call(this,n.space),o.editable||(d(this,f,void 0),d(this,g,void 0),this.sheet.hidden=!0,this.pane.hidden=!0,this.error.textContent=le(ce(this.locale()),"This chart contains unsupported content and is read-only. Its original workbook is preserved.")),this.dialog.show(),o.editable}close(){this.dialog.close()}},$=new WeakMap,D=new WeakMap,y=new WeakMap,w=new WeakMap,A=new WeakMap,f=new WeakMap,g=new WeakMap,N=new WeakMap,S=new WeakMap,E=new WeakMap,u=new WeakSet,x=function(i){if(d(this,f,i),!i)return;this.sheet.data=de(i),this.pane.chartSpace=i;let e=pe(i),t=O(this.dialog.ownerDocument,ue(i,{...q,...e?{formatting:e}:{}}));t?this.preview.replaceChildren(t):this.preview.replaceChildren()},C=function(i){var a;if(d(this,g,i),!i)return;this.sheet.data=fe(i),this.pane.source=Le(i,h(this,S));let e=(a=ge(i))==null?void 0:a.summary,t=e&&O(this.dialog.ownerDocument,me(e,q));t?this.preview.replaceChildren(t):this.preview.replaceChildren()},M=async function(){let i=h(this,w),e=h(this,f),t=h(this,A),a=h(this,g);if(!(h(this,E)||!i||!e&&!a||!t)){d(this,E,!0);for(let r of h(this,y).values())r.disabled=!0;try{let r=e?await we(t,e):await Se(t,a,h(this,N)),s=await R(r);if(!s)throw new Error("The chart could not be written.");let n=Math.min(1600,Math.max(120,Math.round(F*i.height/i.width))),o=await h(this,D).call(this,this.dialog.ownerDocument,Ee(s.view,F,n),F,n);await h(this,$).call(this,{workbook:r,preview:ve(o.width,o.height,o.rgba)},i),this.dialog.close()}catch(r){this.error.textContent=r instanceof Error?r.message:"The chart was not saved."}finally{d(this,E,!1);for(let r of h(this,y).values())r.disabled=!1}}},B);export{qe as ChartObjectEditor};
