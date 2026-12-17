const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/add-in-pane-NF5UGAUU-BFcP0QIp.js","assets/ribbon-tab-cue-X3TCVZSJ-BgTOfe7J.js","assets/index-CyMnUluz.js","assets/index-Fkk-cnYM.css","assets/add-in-manifest-file-J7JLC62F-sIc5dFiT.js"])))=>i.map(i=>d[i]);
var fu=Object.defineProperty;var J=t=>{throw TypeError(t)};var Eu=(t,u,e)=>u in t?fu(t,u,{enumerable:!0,configurable:!0,writable:!0,value:e}):t[u]=e;var N=(t,u,e)=>Eu(t,typeof u!="symbol"?u+"":u,e),Q=(t,u,e)=>u.has(t)||J("Cannot "+e);var C=(t,u,e)=>(Q(t,u,"read from private field"),e?e.call(t):u.get(t)),S=(t,u,e)=>u.has(t)?J("Cannot add the same private member more than once"):u instanceof WeakSet?u.add(t):u.set(t,e),E=(t,u,e,i)=>(Q(t,u,"write to private field"),i?i.call(t,e):u.set(t,e),e);import{_ as H}from"./index-CyMnUluz.js";import{cG as pu,cH as mu,c0 as Fu,c1 as Du,cI as hu,c3 as p,c2 as L,b_ as bu,cw as gu,cJ as xu,cK as iu}from"./ribbon-tab-cue-X3TCVZSJ-BgTOfe7J.js";var X=new WeakMap,Y=32;function vu(t){let u=X.get(t)??new Map;return X.set(t,u),u}var Z=Symbol.for("office-ui.add-in-runtime"),yu="office-add-in-runtime-changed",wu="office-add-in-runtime-refreshed";function nu(t){for(let u of t){let e=u;if(e[Z]!==void 0)return e[Z]}}function ku(t,u){try{let e=new URL(t);if(e.protocol==="https:"&&!e.username&&!e.password&&(u==null?void 0:u.frameSrcEnforced)===!0&&u.origins.includes(e.origin))return e}catch{}}var uu=Symbol.for("office-ui.add-in-preferences");function V(t){for(let u of t)if(u[uu]!==void 0)return u[uu]}var au=new Map([["selection","1.1"],["textcoercion","1.1"]]);function Iu(t){return au.has(t.toLowerCase())}function $u(t){return t?{sets:au}:{}}var Mu=Symbol.for("office-ui.add-in-catalog"),Lu=Symbol.for("office-ui.add-in-storefront"),Su=Symbol.for("office-ui.add-in-marketplace-resolver");function Ru(t){let u,e,i;for(let n of t){let a=n;u??(u=a[Mu]),e??(e=a[Lu]),i===void 0&&(i=a[Su])}return{catalog:u??[],storefront:e??"off",resolver:i}}function ru(t){for(let u of t.icons)if(u.kind==="package"&&u.preview)return u.preview}var Tu={"Office Add-ins":["Compléments Office","Office-Add-Ins","Complementos de Office","Office 加载项","Office アドイン","Office 추가 기능"],"Admin Managed":["Gérés par l’administrateur","Vom Administrator verwaltet","Administrados por el administrador","管理员管理","管理者が管理","관리자 관리"],Store:["Boutique","Store","Tienda","应用商店","ストア","스토어"],"Search add-ins":["Rechercher des compléments","Add-Ins suchen","Buscar complementos","搜索加载项","アドインを検索","추가 기능 검색"],"Upload My Add-in":["Charger mon complément","Mein Add-In hochladen","Cargar mi complemento","上传我的加载项","自分のアドインをアップロード","내 추가 기능 업로드"],"No matching add-ins.":["Aucun complément correspondant.","Keine passenden Add-Ins.","No hay complementos que coincidan.","没有匹配的加载项。","一致するアドインがありません。","일치하는 추가 기능이 없습니다."],"No add-ins are available in this editor.":["Aucun complément disponible dans cet éditeur.","In diesem Editor sind keine Add-Ins verfügbar.","No hay complementos disponibles en este editor.","此编辑器中没有可用的加载项。","このエディターで利用できるアドインはありません。","이 편집기에서 사용할 수 있는 추가 기능이 없습니다."],"Local add-in installation is unavailable in Visio.":["L’installation de compléments locaux est indisponible dans Visio.","Lokale Add-Ins können in Visio nicht installiert werden.","La instalación de complementos locales no está disponible en Visio.","Visio 不支持安装本地加载项。","Visio ではローカル アドインをインストールできません。","Visio에서는 로컬 추가 기능을 설치할 수 없습니다."],"Browse Microsoft Marketplace":["Parcourir Microsoft Marketplace","Microsoft Marketplace durchsuchen","Explorar Microsoft Marketplace","浏览 Microsoft Marketplace","Microsoft Marketplace を参照","Microsoft Marketplace 찾아보기"],"Browse add-ins for Microsoft Office. This editor runs add-ins supplied by its host.":["Parcourez les compléments pour Microsoft Office. Cet éditeur exécute les compléments fournis par son hôte.","Suchen Sie nach Add-Ins für Microsoft Office. Dieser Editor führt vom Host bereitgestellte Add-Ins aus.","Explore los complementos para Microsoft Office. Este editor ejecuta los complementos que proporciona su anfitrión.","浏览适用于 Microsoft Office 的加载项。此编辑器运行由宿主提供的加载项。","Microsoft Office のアドインを参照します。このエディターはホストが提供するアドインを実行します。","Microsoft Office용 추가 기능을 찾아봅니다. 이 편집기는 호스트가 제공하는 추가 기능을 실행합니다."],"Could not update the add-in.":["Impossible de mettre à jour le complément.","Das Add-In konnte nicht aktualisiert werden.","No se pudo actualizar el complemento.","无法更新加载项。","アドインを更新できませんでした。","추가 기능을 업데이트하지 못했습니다."],"Loading add-ins…":["Chargement des compléments…","Add-Ins werden geladen…","Cargando complementos…","正在加载加载项…","アドインを読み込んでいます…","추가 기능을 불러오는 중…"],"Close dialog":["Fermer la boîte de dialogue","Dialog schließen","Cerrar el cuadro de diálogo","关闭对话框","ダイアログを閉じる","대화 상자 닫기"],Close:["Fermer","Schließen","Cerrar","关闭","閉じる","닫기"],Cancel:["Annuler","Abbrechen","Cancelar","取消","キャンセル","취소"],Install:["Installer","Installieren","Instalar","安装","インストール","설치"],Open:["Ouvrir","Öffnen","Abrir","打开","開く","열기"],Remove:["Supprimer","Entfernen","Quitar","删除","削除","제거"],"My Add-ins":["Mes compléments","Meine Add-Ins","Mis complementos","我的加载项","マイ アドイン","내 추가 기능"]},qu={"{name} installed.":["{name} a été installé.","{name} wurde installiert.","{name} se ha instalado.","已安装 {name}。","{name} をインストールしました。","{name} 설치를 완료했습니다."],"This editor cannot add commands to built-in ribbon tabs.":["Cet éditeur ne peut pas ajouter de commandes aux onglets intégrés du ruban.","Dieser Editor kann integrierten Menübandregisterkarten keine Befehle hinzufügen.","Este editor no puede agregar comandos a las pestañas integradas de la cinta.","此编辑器无法将命令添加到内置功能区选项卡。","このエディターでは組み込みのリボン タブにコマンドを追加できません。","이 편집기는 기본 리본 탭에 명령을 추가할 수 없습니다."],"Function commands":["Commandes de fonction","Funktionsbefehle","Comandos de función","函数命令","関数コマンド","함수 명령"],"Built-in ribbon tab placement":["Placement dans les onglets intégrés du ruban","Platzierung auf integrierten Menübandregisterkarten","Ubicación en pestañas integradas de la cinta","内置功能区选项卡布局","組み込みのリボン タブへの配置","기본 리본 탭 배치"],"Automatic task panes":["Volets automatiques","Automatische Aufgabenbereiche","Paneles de tareas automáticos","自动任务窗格","自動作業ウィンドウ","자동 작업창"],"Microsoft sign-in":["Connexion à Microsoft","Microsoft-Anmeldung","Inicio de sesión de Microsoft","Microsoft 登录","Microsoft サインイン","Microsoft 로그인"],"Context menus":["Menus contextuels","Kontextmenüs","Menús contextuales","上下文菜单","コンテキスト メニュー","상황에 맞는 메뉴"],"Toggle commands":["Commandes à bascule","Umschaltbefehle","Comandos de alternancia","切换命令","切り替えコマンド","전환 명령"],"Shared runtimes":["Environnements d’exécution partagés","Gemeinsame Laufzeitumgebungen","Entornos de ejecución compartidos","共享运行时","共有ランタイム","공유 런타임"],"Mobile add-ins":["Compléments mobiles","Mobile Add-Ins","Complementos móviles","移动加载项","モバイル アドイン","모바일 추가 기능"],"Dynamic ribbon commands":["Commandes dynamiques du ruban","Dynamische Menübandbefehle","Comandos dinámicos de la cinta","动态功能区命令","動的なリボン コマンド","동적 리본 명령"],"Manifest version overrides":["Remplacements de version du manifeste","Überschreibungen der Manifestversion","Invalidaciones de versión del manifiesto","清单版本替代","マニフェストのバージョン オーバーライド","매니페스트 버전 재정의"],"Icon preview":["Aperçu de l’icône","Symbolvorschau","Vista previa del icono","图标预览","アイコンのプレビュー","아이콘 미리 보기"],"Icon preview unavailable":["Aperçu de l’icône indisponible","Symbolvorschau nicht verfügbar","Vista previa del icono no disponible","图标预览不可用","アイコンのプレビューを利用できません","아이콘 미리 보기를 사용할 수 없음"],"Resize add-in pane":["Redimensionner le volet du complément","Add-In-Bereich vergrößern oder verkleinern","Cambiar el tamaño del panel del complemento","调整加载项窗格大小","アドイン ウィンドウのサイズを変更","추가 기능 창 크기 조정"],"The host must enforce a frame policy to run add-ins.":["L’hôte doit appliquer une politique de cadres pour exécuter les compléments.","Der Host muss zum Ausführen von Add-Ins eine Frame-Richtlinie durchsetzen.","El anfitrión debe aplicar una política de marcos para ejecutar complementos.","宿主必须强制实施框架策略才能运行加载项。","アドインを実行するには、ホストがフレーム ポリシーを適用する必要があります。","추가 기능을 실행하려면 호스트가 프레임 정책을 적용해야 합니다."],"Save this add-in in host preferences.":["Enregistrer ce complément dans les préférences de l’hôte.","Dieses Add-In in den Host-Einstellungen speichern.","Guardar este complemento en las preferencias del anfitrión.","将此加载项保存到宿主首选项。","このアドインをホストの設定に保存します。","이 추가 기능을 호스트 기본 설정에 저장합니다."],"Install for this editor session.":["Installer pour cette session.","Für diese Editorsitzung installieren.","Instalar para esta sesión.","为此编辑器会话安装。","このセッションにインストールします。","이 편집기 세션에 설치합니다."],"This add-in runs only when opened.":["Ce complément s’exécute à l’ouverture.","Dieses Add-In wird erst beim Öffnen ausgeführt.","Este complemento solo se ejecuta al abrirlo.","此加载项仅在打开时运行。","このアドインは開いたときにだけ実行されます。","이 추가 기능은 열 때만 실행됩니다."],"Content add-ins are unavailable in this editor.":["Les compléments de contenu sont indisponibles dans cet éditeur.","Inhalts-Add-Ins sind in diesem Editor nicht verfügbar.","Los complementos de contenido no están disponibles en este editor.","此编辑器不支持内容加载项。","このエディターではコンテンツ アドインを使用できません。","이 편집기에서는 콘텐츠 추가 기능을 사용할 수 없습니다."],"Could not load saved add-ins.":["Impossible de charger les compléments enregistrés.","Gespeicherte Add-Ins konnten nicht geladen werden.","No se pudieron cargar los complementos guardados.","无法加载已保存的加载项。","保存済みのアドインを読み込めませんでした。","저장된 추가 기능을 불러오지 못했습니다."],"Add-in details":["Détails du complément","Add-In-Details","Detalles del complemento","加载项详情","アドインの詳細","추가 기능 세부 정보"],"Open the task pane from its ribbon command.":["Ouvrez le volet Office à partir de sa commande dans le ruban.","Öffnen Sie den Aufgabenbereich über den zugehörigen Menübandbefehl.","Abra el panel de tareas con su comando en la cinta.","请通过功能区中的命令打开任务窗格。","リボンのコマンドから作業ウィンドウを開いてください。","리본 명령을 사용하여 작업창을 여세요."],"This add-in has no compatible task pane.":["Ce complément ne fournit aucun volet compatible.","Dieses Add-In hat keinen kompatiblen Aufgabenbereich.","Este complemento no tiene un panel de tareas compatible.","此加载项没有兼容的任务窗格。","このアドインに対応する作業ウィンドウはありません。","이 추가 기능에는 호환되는 작업창이 없습니다."],"Microsoft sign-in and access tokens are unavailable.":["La connexion à Microsoft et les jetons d’accès sont indisponibles.","Microsoft-Anmeldung und Zugriffstoken sind nicht verfügbar.","El inicio de sesión de Microsoft y los tokens de acceso no están disponibles.","Microsoft 登录和访问令牌不可用。","Microsoft サインインとアクセストークンは利用できません。","Microsoft 로그인과 액세스 토큰을 사용할 수 없습니다."],"The host has not approved this task pane origin.":["L’hôte n’a pas approuvé l’origine de ce volet.","Der Host hat den Ursprung dieses Aufgabenbereichs nicht zugelassen.","El anfitrión no ha aprobado el origen de este panel de tareas.","宿主尚未批准此任务窗格的来源。","ホストはこの作業ウィンドウのオリジンを承認していません。","호스트에서 이 작업창의 원본을 승인하지 않았습니다."],"The add-in did not connect to this editor.":["Le complément ne s’est pas connecté à cet éditeur.","Das Add-In konnte keine Verbindung mit diesem Editor herstellen.","El complemento no se conectó a este editor.","加载项未能连接到此编辑器。","アドインはこのエディターに接続できませんでした。","추가 기능이 이 편집기에 연결되지 않았습니다."],"The add-in navigated away and was disconnected.":["Le complément a changé de page et a été déconnecté.","Das Add-In hat die Seite gewechselt und wurde getrennt.","El complemento cambió de página y se desconectó.","加载项导航到了其他页面，连接已断开。","アドインが別のページに移動したため切断されました。","추가 기능이 다른 페이지로 이동하여 연결이 끊어졌습니다."],"Supported hosts":["Hôtes pris en charge","Unterstützte Hosts","Aplicaciones compatibles","支持的主机","対応ホスト","지원 호스트"],Requirements:["Configuration requise","Anforderungen","Requisitos","要求","要件","요구 사항"],Icons:["Icônes","Symbole","Iconos","图标","アイコン","아이콘"],"Add from Marketplace link":["Ajouter depuis un lien Marketplace","Über Marketplace-Link hinzufügen","Agregar desde un vínculo de Marketplace","通过 Marketplace 链接添加","Marketplace のリンクから追加","Marketplace 링크에서 추가"],"Review add-in":["Examiner le complément","Add-In prüfen","Revisar el complemento","查看加载项","アドインを確認","추가 기능 검토"],"Enter a Microsoft Marketplace link or asset ID.":["Saisissez un lien Microsoft Marketplace ou un ID de ressource.","Geben Sie einen Microsoft Marketplace-Link oder eine Asset-ID ein.","Escribe un vínculo de Microsoft Marketplace o un identificador de recurso.","请输入 Microsoft Marketplace 链接或资产 ID。","Microsoft Marketplace のリンクまたはアセット ID を入力してください。","Microsoft Marketplace 링크 또는 자산 ID를 입력하세요."]},ou=["fr","de","es","zh-CN","ja","ko"],Uu=new Map([...Object.entries(Tu),...Object.entries(qu),["Choose a local add-in file",["Choisir un fichier de complément local","Lokale Add-In-Datei auswählen","Elegir un archivo de complemento local","选择本地加载项文件","ローカルのアドイン ファイルを選択","로컬 추가 기능 파일 선택"]],["Installed for this editor. Running add-ins is unavailable.",["Installé pour cet éditeur. L’exécution des compléments est indisponible.","Für diesen Editor installiert. Add-Ins können derzeit nicht ausgeführt werden.","Instalado para este editor. No se pueden ejecutar complementos.","已为此编辑器安装。暂时无法运行加载项。","このエディターにインストール済みです。アドインは実行できません。","이 편집기에 설치되었습니다. 추가 기능을 실행할 수 없습니다."]],["Declared publisher",["Éditeur déclaré","Angegebener Herausgeber","Editor declarado","声明的发布者","申告された発行元","명시된 게시자"]],["Origins this add-in may load",["Origines que ce complément peut charger","Quellen, von denen dieses Add-In Inhalte laden kann","Orígenes desde los que este complemento puede cargar contenido","此加载项可能从以下来源加载内容","このアドインが読み込む可能性のあるオリジン","이 추가 기능이 콘텐츠를 불러올 수 있는 원본"]],["Review add-in permissions",["Vérifier les autorisations du complément","Add-In-Berechtigungen prüfen","Revisar los permisos del complemento","审核加载项权限","アドインのアクセス許可を確認","추가 기능 권한 검토"]],["This add-in requests:",["Ce complément demande les autorisations suivantes :","Dieses Add-In fordert Folgendes an:","Este complemento solicita:","此加载项请求：","このアドインは次のアクセス許可を要求します。","이 추가 기능이 다음 권한을 요청합니다."]],["Use add-in settings and check the active document view",["Utiliser les paramètres du complément et consulter l’affichage actif du document","Add-In-Einstellungen verwenden und die aktive Dokumentansicht prüfen","Usar la configuración del complemento y consultar la vista activa del documento","使用加载项设置并查看当前文档视图","アドインの設定を使用し、文書の現在の表示モードを確認する","추가 기능 설정을 사용하고 현재 문서 보기를 확인"]],["Read this document",["Lire ce document","Dieses Dokument lesen","Leer este documento","读取此文档","この文書を読み取る","이 문서 읽기"]],["Read and obtain a full copy of this document",["Lire ce document et en obtenir une copie complète","Dieses Dokument lesen und eine vollständige Kopie abrufen","Leer y obtener una copia completa de este documento","读取并获取此文档的完整副本","この文書を読み取り、完全なコピーを取得する","이 문서를 읽고 전체 사본 가져오기"]],["Change the selection in this document",["Modifier la sélection dans ce document","Die Auswahl in diesem Dokument ändern","Modificar la selección de este documento","更改此文档中选中的内容","この文書で選択されている内容を書き換える","이 문서에서 선택한 내용 변경"]],["Read and change this document",["Lire et modifier ce document","Dieses Dokument lesen und ändern","Leer y modificar este documento","读取并更改此文档","この文書を読み取り、変更する","이 문서 읽기 및 변경"]],["Request an unsupported permission ({permission})",["Demander une autorisation non prise en charge ({permission})","Eine nicht unterstützte Berechtigung anfordern ({permission})","Solicitar un permiso no compatible ({permission})","请求不受支持的权限（{permission}）","未対応のアクセス許可（{permission}）を要求する","지원되지 않는 권한 요청({permission})"]],["Update this add-in and keep version {version}",["Mettre à jour ce complément en conservant la version {version}","Dieses Add-In aktualisieren und Version {version} beibehalten","Actualizar este complemento y mantener la versión {version}","更新此加载项并保留版本 {version}","バージョン {version} のままこのアドインを更新","버전 {version}을 유지하면서 이 추가 기능 업데이트"]],["Update from {oldVersion} to {newVersion}",["Mettre à jour de la version {oldVersion} vers la version {newVersion}","Von Version {oldVersion} auf Version {newVersion} aktualisieren","Actualizar de la versión {oldVersion} a la versión {newVersion}","从 {oldVersion} 更新到 {newVersion}","{oldVersion} から {newVersion} に更新","{oldVersion}에서 {newVersion}(으)로 업데이트"]],["None",["Aucun","Keine","Ninguno","无","なし","없음"]],["Update",["Mettre à jour","Aktualisieren","Actualizar","更新","更新","업데이트"]],["This add-in is already installed.",["Ce complément est déjà installé.","Dieses Add-In ist bereits installiert.","Este complemento ya está instalado.","此加载项已安装。","このアドインは既にインストールされています。","이 추가 기능은 이미 설치되었습니다."]],["Unsupported feature",["Fonctionnalité non prise en charge","Nicht unterstützte Funktion","Característica no compatible","不受支持的功能","未対応の機能","지원되지 않는 기능"]],["Unavailable requirement",["Configuration requise non satisfaite","Nicht erfüllte Anforderung","Requisito no satisfecho","不满足的要求","満たされていない要件","충족되지 않은 요구 사항"]],["The add-in manifest is invalid.",["Le manifeste du complément est invalide.","Das Add-In-Manifest ist ungültig.","El manifiesto del complemento no es válido.","加载项清单无效。","アドイン マニフェストが無効です。","추가 기능 매니페스트가 잘못되었습니다."]],["The add-in package is invalid or missing a file.",["Le package du complément est invalide ou il manque un fichier.","Das Add-In-Paket ist ungültig oder eine Datei fehlt.","El paquete del complemento no es válido o le falta un archivo.","加载项包无效或缺少文件。","アドイン パッケージが無効か、ファイルが不足しています。","추가 기능 패키지가 잘못되었거나 파일이 누락되었습니다."]],["The add-in file exceeds the size or entry limit.",["Le fichier du complément dépasse la limite de taille ou de nombre d’entrées.","Die Add-In-Datei überschreitet die Grenze für Größe oder Anzahl der Einträge.","El archivo supera el límite de tamaño o de entradas.","加载项文件超过大小或条目数限制。","アドイン ファイルがサイズまたは項目数の上限を超えています。","추가 기능 파일이 크기 또는 항목 수 제한을 초과합니다."]],["The add-in specifies an unsafe URL or origin.",["Le complément indique une URL ou une origine non sûre.","Das Add-In gibt eine unsichere URL oder einen unsicheren Ursprung an.","El complemento especifica una URL o un origen no seguros.","加载项指定了不安全的 URL 或来源。","アドインに安全でない URL またはオリジンが指定されています。","추가 기능에 안전하지 않은 URL 또는 원본이 지정되었습니다."]],["The add-in does not support this editor.",["Le complément ne prend pas en charge cet éditeur.","Das Add-In unterstützt diesen Editor nicht.","El complemento no es compatible con este editor.","此加载项不支持此编辑器。","このアドインはこのエディターに対応していません。","이 추가 기능은 이 편집기를 지원하지 않습니다."]],["This manifest version is unsupported.",["Cette version du manifeste n’est pas prise en charge.","Diese Manifestversion wird nicht unterstützt.","Esta versión del manifiesto no es compatible.","不支持此清单版本。","このマニフェスト バージョンには対応していません。","이 매니페스트 버전은 지원되지 않습니다."]],["This add-in type is unsupported.",["Ce type de complément n’est pas pris en charge.","Dieser Add-In-Typ wird nicht unterstützt.","Este tipo de complemento no es compatible.","不支持此加载项类型。","この種類のアドインには対応していません。","이 추가 기능 유형은 지원되지 않습니다."]]]);function _u(t){return pu(t,ou,"en")}function Ou(t,u){let e=ou.findIndex(i=>i===t);return i=>{var n;return((n=Uu.get(i))==null?void 0:n[e])??u(i)}}var Vu=new Map([["Document.Restricted.User","Use add-in settings and check the active document view"],["Document.Read.User","Read this document"],["Document.ReadAll.User","Read and obtain a full copy of this document"],["Document.Write.User","Change the selection in this document"],["Document.ReadWrite.User","Read and change this document"]]);function zu(t,u){let e=Vu.get(t);return e?u(e):u("Request an unsupported permission ({permission})").replace("{permission}",t)}var Nu=new Map([["executefunction","Function commands"],["built-in ribbon tab","Built-in ribbon tab placement"],["automatic task pane","Automatic task panes"],["web application identity","Microsoft sign-in"],["contextmenu","Context menus"],["togglebutton","Toggle commands"],["shared runtime","Shared runtimes"],["mobile form factor","Mobile add-ins"],["dynamic ribbon command","Dynamic ribbon commands"],["versionoverrides","Manifest version overrides"]]);function su(t,u){if(t.kind==="requirement")return`${u("Unavailable requirement")} · ${t.requirement.name} ${t.requirement.minVersion}`;let e=Nu.get(t.feature.toLowerCase());return e?`${u("Unsupported feature")} · ${u(e)}`:u("Unsupported feature")}function du(t,u){return[...new Set(t.issues.map(e=>su(e,u)))].slice(0,12)}function lu(t,u,e){let{manifest:i}=t,n=Array.from(i.description),a=u==null?void 0:u.manifest.version,r=i.version;return{description:n.length>250?`${n.slice(0,249).join("")}…`:i.description,permissions:i.permissions.length?i.permissions.map(o=>zu(o,e)):[e("None")],origins:[...new Set([...i.entryOrigins,...i.declaredOrigins])].join(", "),update:a&&(u==null?void 0:u.digest)!==t.digest?a===r?e("Update this add-in and keep version {version}").replace("{version}",r):e("Update from {oldVersion} to {newVersion}").replace("{oldVersion}",a).replace("{newVersion}",r):void 0}}var G="installed-add-in.";function Pu(t,u,e,i,n){let a=[...u.values()].flatMap(o=>o.manifest.tabs.filter(({groups:d})=>!d.every(({commands:B})=>B.every(s=>s.kind==="inactive"&&s.issue.kind==="unsupported"&&s.issue.feature==="built-in ribbon tab"))).map(d=>({id:`${G}${o.manifest.id}.${d.id}`,label:d.label,groups:d.groups.map(B=>({label:B.label,commands:B.commands.map((s,c)=>{let h=`${B.id}.${c}`,g=ru(o.manifest),y={id:h,label:s.label,icon:"addIns",...g&&{iconImage:g}};if(s.kind==="inactive"){let{issue:m}=s;return{...y,disabled:!0,title:su(m,i)}}let{reason:f}=e.pane(o,s.url);return f?{...y,disabled:!0,title:f}:{...y,run:()=>{e.open(o,s.url)}}})}))}))),r=t.querySelector("office-ui-ribbon, pptx-ui-ribbon-tabs");if(r){if("setInstalledAddInTabs"in r&&typeof r.setInstalledAddInTabs=="function")return r.setInstalledAddInTabs(a);n==null||n(r,a)}}function ju(t){return[...t.querySelectorAll("office-ui-ribbon, pptx-ui-ribbon-tabs")].flatMap(u=>{var n;let e=()=>{var a;return[...((a=u.shadowRoot)==null?void 0:a.querySelectorAll('button[role="tab"]'))??[]]},i=new Map;for(let a of u.querySelectorAll(":scope > [data-add-in]")){let{ribbonTab:r,label:o}=a.dataset;r&&o&&!r.startsWith(G)&&i.set(r,o)}for(let a of e()){let r=a.dataset.ribbonAddInTab,o=(n=a.textContent)==null?void 0:n.trim();r&&o&&!r.startsWith(G)&&i.set(r,o)}return[...i].map(([a,r])=>({id:a,label:r,open:()=>{let o=e().find(d=>d.dataset.tab===a);o!=null&&o.isConnected&&(o.click(),o.focus({preventScroll:!0}))}}))})}function Hu(t,u,e){let{host:i,product:n,scopes:a,selection:r}=t,o=V(a);function d(s,c=s.manifest.pane){var y;let h=nu(a);if(s.manifest.identity)return{reason:e("Microsoft sign-in and access tokens are unavailable.")};if(!h)return{reason:e("Installed for this editor. Running add-ins is unavailable.")};if(h.frameSrcEnforced!==!0)return{reason:e("The host must enforce a frame policy to run add-ins.")};if(!c){let f=s.manifest.tabs.some(({groups:m})=>m.some(({commands:v})=>v.some(({kind:F})=>F==="taskPane")));return{reason:e(f?"Open the task pane from its ribbon command.":"This add-in has no compatible task pane.")}}let g=ku(c,h);return!g||g.origin===((y=i.ownerDocument.location)==null?void 0:y.origin)?{reason:e("The host has not approved this task pane origin.")}:{url:g,runtime:h}}async function B(s,c,h){var D;if(n==="visio")return;let{manifest:g}=s,y=mu(i.ownerDocument),f=()=>{let l=u.get(g.id);if(!(!i.isConnected||(l==null?void 0:l.digest)!==s.digest||V(a)!==o)&&!(c!==void 0&&!l.manifest.tabs.some(({groups:A})=>A.some(({commands:x})=>x.some(k=>k.kind==="taskPane"&&k.url===c)))))return d(l,c)},m=f();if(!(m!=null&&m.url))return;let{openAddInPane:v}=await H(async()=>{const{openAddInPane:l}=await import("./add-in-pane-NF5UGAUU-BFcP0QIp.js");return{openAddInPane:l}},__vite__mapDeps([0,1,2,3])),F=()=>{var A;let l=f();return((A=l==null?void 0:l.url)==null?void 0:A.href)===m.url.href&&l.runtime===m.runtime};if(!F())return;let b=await((D=m.runtime.selection??r)==null?void 0:D());F()&&v(i,{id:g.id,url:m.url,name:g.name,product:n,permissions:g.permissions,selection:b,active:F,scopes:a,t:e,restoreFocus:h??(()=>{y instanceof HTMLElement&&y.isConnected&&y.focus()})})}return{pane:d,open:B,close:s=>{let c=i.querySelector("office-ui-add-in-pane");(c==null?void 0:c.dataset.addInId)===s&&c.remove()}}}var P=new WeakMap,O=new WeakMap;function Gu(t,u=()=>{}){let{host:e,manifestLocale:i,product:n,scopes:a}=t,r=_u(i),o=vu(e),d=Ou(r,t.t),B=Hu(t,o,d),s=V(a),c=()=>{var f;return n==="word"||n==="excel"||!!(((f=nu(a))==null?void 0:f.selection)??t.selection)},h=(f=c())=>({locale:i,capabilities:$u(f)}),g=()=>Pu(e,o,B,d,t.syncTabs),y=s&&n!=="visio"?async(f,m)=>{let v=m??await s.read(n);if(f.aborted)return;let F=new Map;if(v.length){let{readLocalAddIn:b}=await H(async()=>{const{readLocalAddIn:l}=await import("./add-in-manifest-file-J7JLC62F-sIc5dFiT.js").then(A=>A.a);return{readLocalAddIn:l}},__vite__mapDeps([4,2,3,1])),D=c();for(let l of v.slice(0,Y)){if(f.aborted)return;try{let A=new Uint8Array(l),x=await b(A,{...h(D),host:n}),k=o.get(x.manifest.id),T=(k==null?void 0:k.digest)===x.digest&&k.manifest.name===x.manifest.name&&O.get(k)===D?k:x;P.set(T,A),O.set(T,D),F.set(x.manifest.id,T)}catch{}}}if(!f.aborted){for(let[b,D]of o)F.get(b)!==D&&B.close(b);o.clear();for(let[b,D]of F)o.set(b,D)}}:void 0;return{...Ru(a),host:e,installed:o,launcher:B,syncTabs:g,restore:y,tabs:ju(e),t:d,product:n,locale:r,manifestOptions:h,async refreshRuntime(f){if(n==="powerpoint"){let m=c();for(let[v,F]of o){let b=P.get(F);if(!b||O.get(F)===m||!F.manifest.requirements.some(({kind:A,name:x})=>A==="set"&&Iu(x)))continue;let{readLocalAddIn:D}=await H(async()=>{const{readLocalAddIn:A}=await import("./add-in-manifest-file-J7JLC62F-sIc5dFiT.js").then(x=>x.a);return{readLocalAddIn:A}},__vite__mapDeps([4,2,3,1])),l=await D(b,{...h(m),host:n});if(f.aborted)return;o.get(v)!==F||l.digest!==F.digest||(P.set(l,b),O.set(l,m),o.set(v,l))}}f.aborted||await g()},restoreFocus:u,async install({addIn:f,bytes:m,previous:v}){let F=f.manifest.id;if(o.get(F)!==v||!v&&o.size>=Y)throw new Error("Add-in installation changed or reached its limit.");let b=new Uint8Array(m);s&&n!=="visio"&&await s.write(n,F,m),V(a)===s&&(B.close(F),P.set(f,b),O.set(f,c()),o.set(F,f),await g())},async remove(f){s&&n!=="visio"&&await s.write(n,f,void 0),V(a)===s&&(B.close(f),o.delete(f),g())}}}function Wu(t,u,e){var B,s;let{manifest:i}=u,n=t.querySelector("[data-office-add-in-status]");n||(n=t.ownerDocument.createElement("div"),n.dataset.officeAddInStatus="",n.setAttribute("role","status"),n.style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)",t.append(n)),n.textContent="";let a=n;if((B=t.ownerDocument.defaultView)==null||B.requestAnimationFrame(()=>{a.textContent=e("{name} installed.").replace("{name}",i.name)}),xu(t.ownerDocument))return!1;let r=t.querySelector("office-ui-ribbon, pptx-ui-ribbon-tabs"),o=`${G}${i.id}.`,d=[...((s=r==null?void 0:r.shadowRoot)==null?void 0:s.querySelectorAll('[role="tab"]'))??[]].find(({dataset:c})=>{var h;return(h=c.tab)==null?void 0:h.startsWith(o)});return d?(d.click(),d.focus(),!0):!1}var eu=/^WA\d{1,16}$/i;function Ku(t){var r;let u=t.trim();if(eu.test(u))return u.toUpperCase();if(u.length>2048||!/^https:\/\//i.test(u)||/[\\\s]/.test(u))return;let e;try{e=new URL(u)}catch{return}if(e.username||e.password||e.port||(r=u.split("/")[2])!=null&&r.includes("@"))return;let i=e.pathname.split("/").filter(Boolean).at(-1)??"",n=(()=>{switch(e.hostname){case"appsource.microsoft.com":case"marketplace.microsoft.com":return/\/(?:product|marketplace\/apps)\/office\//i.test(e.pathname)?[i]:[];case"store.office.com":return/\/app\.aspx$/i.test(e.pathname)?e.searchParams.getAll("assetid"):[];case"go.microsoft.com":return/^\/fwlink\/?$/i.test(e.pathname)?e.searchParams.getAll("templateid"):[];default:return[]}})(),[a]=n;if(n.length===1&&a&&eu.test(a))return a.toUpperCase()}var Ju={word:"Word",excel:"Excel",powerpoint:"PowerPoint"};function Cu(t,u){let{manifest:e}=t,{permissions:i,origins:n}=lu(t,void 0,u),a=e.icons.slice(0,8),r=e.tabs.flatMap(({groups:d})=>d.flatMap(({commands:B})=>B.filter(s=>s.kind==="inactive"&&s.issue.kind==="unsupported"&&s.issue.feature==="built-in ribbon tab"))),o=`unplaced-${e.id}`;return p`<dl>
			<dt>${u("Declared publisher")}</dt><dd>${e.publisher}</dd>
			<dt>${u("Supported hosts")}</dt
			><dd>${e.hosts.map(d=>Ju[d]).join(", ")}</dd>
			<dt>${u("Requirements")}</dt>
			<dd
				>${[...new Set(e.requirements.map(({name:d,minVersion:B,maxVersion:s})=>`${d} ${B}${s?` - ${s}`:""}`))].join(", ")||u("None")}</dd
			>
			<dt>${u("Icons")}</dt>
			<dd
				>${a.length?a.map(d=>d.kind==="package"&&d.preview?p`<img
											src=${d.preview}
											width="32"
											height="32"
											alt=${u("Icon preview")}
										/>`:p`<span class="icon-placeholder">
											${iu("addIns","tile-icon")}
											${d.kind==="remote"?new URL(d.url).hostname:u("Icon preview unavailable")}
										</span>`):u("None")}</dd
			>
			<dt>${u("Origins this add-in may load")}</dt><dd>${n||u("None")}</dd>
		</dl>
		${r.length?p` <p id=${o}
							>${u("This editor cannot add commands to built-in ribbon tabs.")}</p
						>
						<ul
							>${r.map(d=>p`
									<li
										><button type="button" disabled aria-describedby=${o}
											>${d.label}</button
										></li
									>
								`)}</ul
						>`:L}
		<p>${u("This add-in requests:")}</p>
		<ul
			>${i.map(d=>p`<li>${d}</li>`)}</ul
		>`}function Qu(t,u,e,i){let{manifest:n}=t,{description:a,update:r}=lu(t,u,e),o=(u==null?void 0:u.digest)===t.digest;return p`<section aria-labelledby="consent-title" class="consent">
		<h3 id="consent-title" tabindex="-1">${e("Review add-in permissions")}</h3>
		<p class="tile-name">${n.name} (${n.version})</p><p>${a}</p>
		${r?p`<p>${r}</p>`:L} ${Cu(t,e)}
		<p
			>${e(i.persistent?"Save this add-in in host preferences.":"Install for this editor session.")}</p
		>
		<p>${i.reason??e("This add-in runs only when opened.")}</p>
		${du(n,e).map(d=>p`<p>${d}</p>`)}
		${o?p`<p>${e("This add-in is already installed.")}</p>`:L}
	</section>`}function Xu(t,u,e,i){let n=e(u?"Update":"Install"),a=(u==null?void 0:u.digest)===t.digest;return p`<button type="button" slot="footer" ?disabled=${i.busy} @click=${i.cancel}
			>${e("Cancel")}</button
		><button
			type="button"
			slot="footer"
			class="primary"
			aria-label=${`${n} ${t.manifest.name}`}
			?disabled=${a||i.busy}
			@click=${i.confirm}
			>${n}</button
		>`}var Yu="https://marketplace.microsoft.com/en-us/marketplace/apps?product=office",K="upload-unavailable";function Zu(t){try{let u=new URL(t);if(u.protocol==="https:"&&!u.username&&!u.password)return u.href}catch{}}function j(t,u,e,i){return p`<li class="tile"
		>${i?p`<img class="tile-icon" src=${i} alt="" />`:iu("addIns","tile-icon")}<div
			class="tile-body"
		>
			<p class="tile-name">${t}</p>
			<div class="tile-actions">${u}</div>${e}
		</div></li
	>`}function ue({session:t,pivot:u,query:e,busy:i,open:n,change:a,read:r}){let{installed:o,tabs:d,catalog:B,storefront:s,t:c,locale:h,product:g,launcher:y}=t,f=e.trim().toLocaleLowerCase(h),m=D=>D.toLocaleLowerCase(h).includes(f),v=(D,l,A,x)=>p`<button
			type="button"
			aria-label=${`${c(D)} ${l}`}
			?disabled=${i||!!x}
			aria-describedby=${x??L}
			@click=${A}
			>${c(D)}</button
		>`,F=new Set(d.map(({id:D})=>D)),b=[];switch(u){case"My Add-ins":b=d.filter(({label:l})=>m(l)).map(({id:l,label:A,open:x})=>{var T;let k=(T=B.find(Bu=>Bu.id===l))==null?void 0:T.remove;return j(A,[v("Open",A,()=>n(x)),k?v("Remove",A,()=>a(k)):L])});for(let l of o.values()){let{manifest:A}=l;if(!m(A.name))continue;let{reason:x}=y.pane(l),k=`pane-unavailable-${A.id}`;b.push(j(`${A.name} (${A.version})`,[v("Open",A.name,()=>n(()=>{y.open(l,void 0,t.restoreFocus)}),x?k:void 0),v("Remove",A.name,()=>a(()=>t.remove(A.id)))],p`${x?p`<p id=${k}>${x}</p>`:L}
							${du(A,c).map(T=>p`<p>${T}</p>`)}
							<details class="tile-details"
								><summary>${c("Add-in details")}</summary>
								${Cu(l,c)}
							</details>`,ru(A)))}break;case"Admin Managed":b=B.filter(({id:l,label:A})=>!F.has(l)&&m(A)).map(({label:l,install:A})=>j(l,v("Install",l,()=>a(A))));break;case"Store":if(s==="off")break;if(s.kind==="catalog"){b=s.entries.filter(({label:l})=>m(l)).map(l=>j(l.label,v("Install",l.label,()=>r(A=>l.read(A)),g==="visio"?K:void 0)));break}let D=Zu(s.url??Yu);if(D)return p`<p
						>${c("Browse add-ins for Microsoft Office. This editor runs add-ins supplied by its host.")}</p
					>
					<a href=${D} target="_blank" rel="noopener noreferrer"
						>${s.label??c("Browse Microsoft Marketplace")}</a
					>`;break}return b.length?p`<ul class="tiles"
				>${b}</ul
			>`:p`<p class="empty"
				>${c(f?"No matching add-ins.":"No add-ins are available in this editor.")}</p
			>`}var tu=["My Add-ins","Admin Managed","Store"];function ee(t){let{session:u}=t,{t:e,storefront:i,product:n}=u,a=i==="off"?tu.slice(0,2):tu,r=n==="visio",o=e("Local add-in installation is unavailable in Visio."),d=e("Search add-ins");return p`<div
			class="pivots"
			role="tablist"
			aria-label=${e("Office Add-ins")}
			@keydown=${B=>t.key(B,a)}
		>
			${a.map((B,s)=>p`<button
						type="button"
						role="tab"
						id=${`pivot-${s}`}
						aria-selected=${String(t.pivot===B)}
						aria-controls="list"
						tabindex=${t.pivot===B?0:-1}
						@click=${()=>t.select(B)}
						>${e(B)}</button
					>`)}
		</div>
		<div id="list" role="tabpanel" aria-labelledby=${`pivot-${a.indexOf(t.pivot)}`}>
			<div class="tools">
				<input
					type="search"
					aria-label=${d}
					placeholder=${d}
					maxlength="120"
					.value=${t.query}
					@input=${t.search}
				/>
				<button
					id="upload"
					class="link"
					type="button"
					?disabled=${r||t.busy}
					aria-describedby=${r?K:t.error?"add-in-error":L}
					@click=${t.pick}
					>${e("Upload My Add-in")}</button
				>
				<input
					hidden
					type="file"
					accept=".xml,.json,.zip"
					aria-label=${e("Choose a local add-in file")}
					?disabled=${r||t.busy}
					@change=${t.upload}
				/>
			</div>
			${t.alert}
			${r?p`<p class="empty" id=${K}>${o}</p>`:L}
			${t.marketplace}
			${ue({session:u,pivot:t.pivot,query:t.query,busy:t.busy,open:t.open,change:t.change,read:t.read})}
		</div>`}function te(t,u,e){if(!t.resolver||t.product==="visio")return L;let{t:i}=t;return p`<form class="tools" @submit=${e}>
		<label for="marketplace-link">${i("Add from Marketplace link")}</label>
		<input id="marketplace-link" type="text" maxlength="2048" ?disabled=${u} />
		<button type="submit" ?disabled=${u}>${i("Review add-in")}</button>
	</form>`}var ie=`:host {
	display: contents;
}
office-ui-dialog {
	z-index: 1201;
}
office-ui-dialog::part(box) {
	width: min(760px, calc(100vw - 32px));
	min-width: 0;
	max-width: none;
	height: min(540px, calc(100dvh - 32px));
	box-shadow: var(--office-shadow-lg);
}
office-ui-dialog::part(body) {
	flex: 1;
	min-height: 0;
	overflow-wrap: anywhere;
}
.pivots,
.tools,
.tile-actions {
	display: flex;
	gap: var(--office-space-3);
	align-items: center;
	flex-wrap: wrap;
}
.pivots {
	border-bottom: var(--office-border-width) solid var(--office-border);
	margin-bottom: var(--office-space-4);
}
button,
input[type='search'] {
	box-sizing: border-box;
	min-height: var(--office-target-size);
	border: var(--office-border-width) solid var(--office-control-border);
	border-radius: var(--office-radius);
	padding: var(--office-space-1) var(--office-space-3);
	color: var(--office-foreground);
	background: var(--office-background);
	font: inherit;
}
button {
	cursor: pointer;
}
button:disabled {
	color: var(--office-muted-foreground);
	cursor: default;
}
button:enabled:hover {
	background: var(--office-surface);
}
button:focus-visible,
input:focus-visible,
a:focus-visible {
	outline: var(--office-focus-width) solid var(--office-ring);
	outline-offset: var(--office-focus-offset);
}
.pivots button {
	border: 0;
	border-bottom: var(--office-border-width-thick) solid transparent;
	border-radius: 0;
	text-transform: uppercase;
}
.pivots button[aria-selected='true'] {
	border-color: var(--office-accent);
	font-weight: var(--office-font-weight-bold);
}
@media (forced-colors: active) {
	.pivots button[aria-selected='true'] {
		forced-color-adjust: none;
		border-color: Highlight;
		background: Highlight;
		color: HighlightText;
	}
}
input[type='search'] {
	flex: 1 1 14rem;
	min-width: 0;
	background: var(--office-field-background);
	color: var(--office-field-foreground);
}
a,
a:visited,
button.link:enabled {
	color: var(--office-accent-ink);
}
button.link {
	border-color: transparent;
	text-decoration: underline;
	text-underline-offset: 0.15em;
}
.tiles {
	list-style: none;
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 250px), 1fr));
	gap: var(--office-space-3);
	padding: 0;
	margin: var(--office-space-4) 0;
}
.tile {
	display: flex;
	align-items: flex-start;
	gap: var(--office-space-3);
	padding: var(--office-space-4);
	border: var(--office-border-width) solid var(--office-border);
	border-radius: var(--office-radius-md);
	background: var(--office-surface);
}
.icon-placeholder {
	display: flex;
	align-items: center;
	gap: var(--office-space-2);
}
.tile-icon {
	object-fit: contain;
	flex: none;
	width: var(--office-icon-size-md);
	height: var(--office-icon-size-md);
	fill: none;
	stroke: var(--office-accent-ink);
	stroke-width: var(--office-icon-stroke);
}
.tile-name,
dt {
	font-weight: var(--office-font-weight-bold);
}
.tile-name {
	margin: 0;
}
.tile-actions,
.tile-details {
	margin-top: var(--office-space-3);
}
.tile-details summary {
	cursor: pointer;
}
.tile-details[open] > :not(summary) {
	margin-inline-start: var(--office-space-4);
}
.empty,
.status {
	color: var(--office-muted-foreground);
}
.error {
	color: var(--office-danger);
}
.error:empty,
.status:empty {
	margin: 0;
}
h3 {
	font-size: var(--office-font-size-lg);
	margin: 0 0 var(--office-space-4);
}
h3:focus {
	outline: none;
}
dd {
	margin: var(--office-space-1) 0 var(--office-space-3);
}
button.primary:enabled {
	background: var(--office-accent);
	border-color: var(--office-accent);
	color: var(--office-accent-foreground);
}
button.primary:enabled:hover {
	filter: brightness(0.92);
}
[slot='footer'] {
	min-width: var(--office-dialog-button-min-width);
}
@media (forced-colors: active) {
	.pivots button[aria-selected='true'] {
		border-bottom-color: Highlight;
	}
}
`,W,I,q,z,R,M,$,w,U,_,cu=(W=class extends Fu{constructor(){super(...arguments);S(this,I);S(this,q,"My Add-ins");S(this,z,"");S(this,R,"");S(this,M,"");S(this,$);S(this,w);S(this,U);S(this,_,new AbortController);N(this,"upload",u=>{var n;let e=u.currentTarget;if(!(e instanceof HTMLInputElement))return;let i=(n=e.files)==null?void 0:n[0];e.value="",i&&this.read(()=>i)});N(this,"resolve",u=>{u.preventDefault();let e=C(this,I);if(!(e!=null&&e.resolver)||C(this,w))return;let i=this.renderRoot.querySelector("#marketplace-link"),n=Ku((i==null?void 0:i.value)??"");if(!n){this.showError(e.t("Enter a Microsoft Marketplace link or asset ID.")),i==null||i.focus();return}let a=e.resolver;this.read(r=>a(n,r),"#marketplace-link")})}show(u,e){var n,a;E(this,I,Gu(u,e)),C(this,I).syncTabs(),u.host.addEventListener(wu,()=>this.requestUpdate(),{signal:C(this,_).signal});for(let r of u.scopes)r.addEventListener(yu,()=>this.requestUpdate(),{signal:C(this,_).signal});E(this,q,u.mode==="getAddIns"&&C(this,I).storefront!=="off"?"Store":"My Add-ins"),this.requestUpdate(),(n=this.shell)==null||n.show(),(a=this.renderRoot.querySelector('input[type="search"]'))==null||a.focus();let i=hu(u.host);C(this,I).restore&&this.restore(C(this,I),i?()=>i:C(this,I).restore)}async restore(u,e){let i=E(this,w,new AbortController);this.requestUpdate();try{await e(i.signal),i.signal.aborted||u.syncTabs()}catch{E(this,M,u.t("Could not load saved add-ins."))}finally{E(this,w,void 0),i.signal.aborted||this.requestUpdate()}}get shell(){return this.renderRoot.querySelector("office-ui-dialog")}disconnectedCallback(){var u;super.disconnectedCallback(),(u=C(this,w))==null||u.abort(),C(this,_).abort()}close(){var u;this.remove(),C(this,U)?C(this,U).call(this):(u=C(this,I))==null||u.restoreFocus()}pivot(u){E(this,q,u),E(this,R,""),E(this,M,""),this.requestUpdate()}pivotKey(u,e){var a;let i=e.indexOf(C(this,q)),n=u.key==="Home"?e[0]:u.key==="End"?e.at(-1):u.key==="ArrowRight"?e[(i+1)%e.length]:u.key==="ArrowLeft"?e[(i+e.length-1)%e.length]:void 0;n&&(u.preventDefault(),this.pivot(n),(a=this.renderRoot.querySelector('[aria-selected="true"]'))==null||a.focus())}async read(u,e="#upload"){var r,o,d,B,s;let i=C(this,I);if(!i||i.product==="visio"||C(this,w))return;let n=E(this,w,new AbortController);E(this,M,""),E(this,R,i.t("Loading add-ins…")),this.requestUpdate();let a;try{if(a=await H(()=>import("./add-in-manifest-file-J7JLC62F-sIc5dFiT.js").then(y=>y.a),__vite__mapDeps([4,2,3,1])),n.signal.aborted||!((r=this.shell)!=null&&r.open))return;let c=await u(n.signal);if(n.signal.aborted||!((o=this.shell)!=null&&o.open))return;let{addIn:h,bytes:g}=await a.readAddInInput(c,{...i.manifestOptions(),host:i.product});if(n.signal.aborted||!((d=this.shell)!=null&&d.open))return;E(this,$,{addIn:h,bytes:g,previous:i.installed.get(h.manifest.id)}),E(this,R,""),E(this,M,"")}catch(c){E(this,R,""),this.showError(i.t((a==null?void 0:a.addInError(c))??"Could not update the add-in."))}finally{if(E(this,w,void 0),(B=this.shell)==null?void 0:B.open){this.requestUpdate();let c=C(this,$)?"#consent-title":e;(s=this.renderRoot.querySelector(c))==null||s.focus()}}}confirm(){let u=C(this,$),e=C(this,I);!u||!e||this.change(async()=>{await e.install(u),E(this,U,()=>{Wu(e.host,u.addIn,e.t)||e.restoreFocus()})})}cancel(){var u;E(this,$,void 0),E(this,R,""),E(this,M,""),this.requestUpdate(),(u=this.renderRoot.querySelector('input[type="search"]'))==null||u.focus()}async change(u){var e,i,n;if(!C(this,w)){E(this,w,new AbortController),E(this,R,""),E(this,M,""),this.requestUpdate();try{await u(),(e=this.shell)==null||e.close()}catch{this.showError(((i=C(this,I))==null?void 0:i.t("Could not update the add-in."))??"")}finally{E(this,w,void 0),(n=this.shell)!=null&&n.open&&this.requestUpdate()}}}showError(u){E(this,M,u),this.requestUpdate(),this.updateComplete.then(()=>{var e,i;return(i=(e=this.renderRoot.querySelector('[role="alert"]'))==null?void 0:e.scrollIntoView)==null?void 0:i.call(e,{block:"nearest"})})}renderError(){return p`<p id="add-in-error" class="error" role="alert">${C(this,M)}</p>`}render(){let u=C(this,I);if(!u)return L;let{t:e}=u;return p`<office-ui-dialog
			.heading=${e("Office Add-ins")}
			.closeLabel=${e("Close dialog")}
			@office-dialog-closed=${i=>{i.target===i.currentTarget&&this.close()}}
		>
			${C(this,$)?p`${this.renderError()}${Qu(C(this,$).addIn,C(this,$).previous,e,{persistent:!!u.restore,reason:u.launcher.pane(C(this,$).addIn).reason})}`:ee({session:u,pivot:C(this,q),query:C(this,z),busy:!!C(this,w),error:C(this,M),alert:this.renderError(),marketplace:C(this,q)==="My Add-ins"?te(u,!!C(this,w),this.resolve):L,select:i=>this.pivot(i),key:(i,n)=>this.pivotKey(i,n),search:i=>{i.currentTarget instanceof HTMLInputElement&&(E(this,z,i.currentTarget.value),this.requestUpdate())},pick:()=>{var i;return(i=this.renderRoot.querySelector('input[type="file"]'))==null?void 0:i.click()},upload:this.upload,open:i=>{var n;E(this,U,i),(n=this.shell)==null||n.close()},change:i=>{this.change(i)},read:i=>{this.read(i)}})}
			<p class="status" role="status">${C(this,R)}</p>
			${C(this,$)?Xu(C(this,$).addIn,C(this,$).previous,e,{cancel:()=>this.cancel(),confirm:()=>this.confirm(),busy:!!C(this,w)}):p`<button type="button" slot="footer" @click=${()=>{var i;return(i=this.shell)==null?void 0:i.close()}}
							>${e("Close")}</button
						>`}
		</office-ui-dialog>`}},I=new WeakMap,q=new WeakMap,z=new WeakMap,R=new WeakMap,M=new WeakMap,$=new WeakMap,w=new WeakMap,U=new WeakMap,_=new WeakMap,N(W,"styles",Du(ie)),W),Au=bu("office-ui-add-ins-dialog",()=>cu,[gu]);function ne(t,u,e){var r;let{host:i}=t,n=(r=i.ownerDocument.defaultView)==null?void 0:r.customElements;Au(n);let a=i.ownerDocument.createElement("office-ui-add-ins-dialog");if(!(!("show"in a)||typeof a.show!="function"))return e.append(a),a.show(t,u),a}const se=Object.freeze(Object.defineProperty({__proto__:null,OfficeUiAddInsDialog:cu,defineAddInsDialog:Au,mountAddInsDialog:ne},Symbol.toStringTag,{value:"Module"}));export{yu as A,se as a};
