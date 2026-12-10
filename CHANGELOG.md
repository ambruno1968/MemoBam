# Changelog

Tutte le modifiche rilevanti a **MemoBam** sono documentate in questo file.
Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e il progetto adotta il [Semantic Versioning](https://semver.org/lang/it/).

## [2.2.1] - 2026-12-10

### Migliorato
- **Intestazione pannello laterale contestuale**: quando è attiva la scheda **Diario**, il titolo del pannello di sinistra diventa **`Allega documento`**, mantenendo **`Archivia documento`** nella scheda **Archivio Documenti**.

### Risolto
- **Data di salvataggio nuove righe Diario**: le nuove attività scritte nel diario vengono sempre registrate con la data del giorno corrente invece che con la data selezionata nel filtro di visualizzazione; se il filtro era impostato su un giorno diverso, viene riportato automaticamente alla data odierna dopo il salvataggio.

## [2.2.0] - 2026-12-01

### Aggiunto
- **Screen elegante di condivisione per le righe del Diario (`#diaryShareModal`)**: generazione automatica su Canvas Retina (`1440px`) di una card PNG ad alta risoluzione con logo vettoriale **MemoBam**, data/ora, badge stato (`✓ Completata` / `⏳ Da terminare`), badge categoria colorato, testo formattato (grassetto, corsivo, elenchi puntati, caselle di spunta vettoriali) ed elenco allegati, con selettore istantaneo **☀️ Card Chiara / 🌙 Card Scura**.
- **Azioni rapide di condivisione ottimizzate per PC**: pulsanti **📋 Copia Screen** (anche tramite `Ctrl+C` a finestra aperta per incollare subito con `Ctrl+V` su WhatsApp, Mail, Teams o Telegram), **💾 Salva PNG**, **📝 Copia Testo** e **📤 Condividi con App**.

### Risolto
- **Condivisione Diario su PC**: eliminato il problema per cui `navigator.share` falliva o perdeva l'attivazione utente su Windows durante il caricamento asincrono; i file dello Screen e degli allegati vengono ora preparati in anticipo in memoria prima dell'invocazione nativa.

## [2.1.1] - 2026-11-24

### Migliorato
- **Branding unificato `MemoBam`**: rimossi tutti i riferimenti visibili a `PWA` nell'interfaccia, nei messaggi toast e nella documentazione sostituendoli con il nome ufficiale **MemoBam**.

## [2.1.0] - 2026-11-24

### Aggiunto
- **Conversione tra Archivio, Diario e Post-IT**: nuovi pulsanti `📓 Sposta in Diario`, `📝 Sposta in Post-IT`, `📁 Sposta in Archivio` nelle finestre di modifica/dettaglio per spostare gli elementi mantenendo contenuti, categorie, stato `Fatto` e allegati (con generazione automatica di `.txt` se si sposta in Archivio una nota priva di allegati).
- **Condivisione (`📤 Condividi`)**: disponibile su tutte le schede di Archivio, Diario, Post-IT, nei dettagli e nell'anteprima file tramite Web Share API (inclusi file allegati dove supportato) con fallback su copia negli appunti.
- **Avviso anteprima > 1 MB e clessidra > 2 secondi**: richiesta di conferma prima di aprire l'anteprima di allegati superiori a `1 MB` e visualizzazione automatica della clessidra animata se l'apertura/lettura supera `2 secondi`.

### Migliorato
- **Ordine schede**: riordinate le schede principali (desktop, mobile e ricerca globale) in **`Diario`**, **`Post-IT`**, **`Archivio`** con avvio predefinito su `Diario`.
- **Adattamento dinamico schermi mobile**: ottimizzati topbar, barra di ricerca, compositore, selettori categorie, modali e anteprime per evitare fuoriuscite orizzontali su smartphone stretti.

### Risolto
- **Leggibilità testo in tema scuro**: forzato `color: var(--text)` e `background-color: transparent` negli editor `.rich-editor` e nelle schede `.diary-text` per rendere sempre leggibile anche il testo incollato con stili inline scuri.

## [2.0.1] - 2026-11-24

### Risolto
- **Menu verticale (mobile) allineato al menu orizzontale**: ridotta la barra di navigazione inferiore alle 3 sezioni principali (`📁 Archivio`, `📓 Diario`, `📝 Post-IT`) eliminando le voci duplicate/ridondanti (`Archivia`, `Sospesi`, `Dati` già accessibile dal menu `☰`) e aggiunto il pulsante `📥 Archivia nuovo documento ▾` nella scheda Archivio su vista mobile.

## [2.0.0] - 2026-11-23

### Aggiunto
- **Indicatore di attesa (`⏳ Clessidra`)**: overlay animato (`#busyOverlay`) e cursore di attesa (`cursor: wait`) con ritardo anti-sfarfallio (`120 ms`) durante lettura, salvataggio, connessione cartella e caricamento file (ideale per cartelle cloud come OneDrive/Google Drive).

### Migliorato
- **Barra superiore essenziale e menu laterale `☰` unificato**: spostati `📁 Cartella`, `🏷️ Categorie`, `⚙️ Dati` e `📲 Installa App` nel menu laterale `☰`, lasciando nella barra superiore solo il contatore schede e il selettore tema `🌙 Scuro / ☀️ Chiaro`.
- **Titolo finestra ricerca**: semplificato `🔍 Risultati Ricerca Parallela` in `🔍 Risultati Ricerca`.

## [1.10.2] - 2026-11-23

### Migliorato
- **Selezione diretta categoria in anteprima file**: sostituito il pulsante `✏️ Modifica / Categoria` con il menu a tendina diretto della categoria (`#previewCategorySelect`) nella barra superiore di `#filePreviewModal`, con salvataggio immediato al cambio selezione.

## [1.10.1] - 2026-11-23

### Risolto
- **Pulsante `✏️ Modifica / Categoria` in anteprima file**: preservati `ownerType` e `ownerId` in `currentPreview` dopo `renderFilePreview()` in `js/app.js` così il clic apre correttamente la modale di modifica.

## [1.10.0] - 2026-11-23

### Aggiunto
- **Gestione manuale delle Categorie**: nuova modale `🏷️ Categorie` per creare, modificare ed eliminare categorie personalizzate con nome, colore e assegnazione selettiva alle funzioni (`📁 Archivio`, `📓 Diario`, `📝 Post-IT`).
- **Categorizzazione e filtri**: selettori di categoria in creazione e modifica per Archivio, Diario e Post-IT, filtri dedicati per sezione, badge colorati sulle schede e ricerca globale estesa al nome categoria (`categorie.json` / IndexedDB `categories`).
- **Pulsante `✏️ Modifica / Categoria` in anteprima file**: possibilità di passare direttamente dall'anteprima documento (`#filePreviewModal`) alla modifica di titolo, note e categoria.

### Risolto
- **Apertura Post-IT al clic sulla scheda**: cliccando su una riga `Post-IT` (`.js-note-row`) ora si apre la finestra di dettaglio, in modo coerente con il Diario.

## [1.9.2] - 2026-11-23

### Risolto
- **Errore `Cannot read properties of null (reading 'transaction')` su Collega Cartella**: reso sicuro `idbTx()` quando `this.db` è `null` e garantito il collegamento della cartella in `connectFolder()` anche se IndexedDB non è disponibile al momento.

## [1.9.1] - 2026-11-23

### Risolto
- **Blocco avvio su aggiornamento IndexedDB**: eseguito `bindEvents()` prima di `storage.init()` in `js/app.js` con gestione `try/catch`, e aggiunti `onversionchange`, `onblocked` e timeout di sicurezza in `openDb()` (`js/storage.js`) così menù, tema, cartella e impostazioni risultano sempre reattivi anche con più schede aperte.

## [1.9.0] - 2026-11-23

### Aggiunto
- **Nuova sezione `📝 Post-IT`**: tab dedicata con titolo obbligatorio, editor ricco, allegati (drag & drop e modale dettaglio), spunta `Fatto`, banner `Da terminare` e terza colonna dedicata nel popup di ricerca parallela (`Appunti/appunti_index.json` e IndexedDB `notes`).

### Migliorato
- **Note pronte compatte**: spostate nel menu a tendina **`⚡ Note pronte ▾`** nella toolbar del Diario (nascoste di default).
- **Caselle di controllo reali (`☑ Spunta`)**: sostituiti i segnaposto `[ ]` / `[x]` con vere `<input type="checkbox">` interattive negli editor e nelle schede salvate (con salvataggio immediato al clic).
- **Scomparsa laterale al bordo**: in finestra PWA installata, la modalità `👁️ Scomparsa` fa scorrere la finestra lateralmente lasciando esposta una striscia di `28 px` sul bordo.

## [1.8.0] - 2026-11-23

### Aggiunto
- **Menu laterale sinistro (`☰`) e ancoraggio finestra PWA**: aggiunti `🪟 Finestra`, `⬅ Ancora a Sx`, `➡ Ancora a Dx`, `⬇ Ancora in Basso` e `👁️ Scomparsa al bordo` (con riapertura automatica al passaggio del mouse o drag & drop in finestra PWA installata).
- **Popup Credits & QR Code PWA** (`#creditsModal`): spostati i credits (`by Bruno Astemio • 📱 PWA`) nel menu sinistro con QR Code offline ([qrcode-memobam.png](icons/qrcode-memobam.png)) e pulsante `📋 Copia link`.

### Migliorato
- **Palette temi**: tema scuro con base **nero** (`#000000`) e tema chiaro con base **blu chiarissimo** (`#EBF4FF`).
- **Badge cartella**: rimossa l'etichetta superflua `(clicca 📁 per riconnettere)` mantenendo la riconnessione in 1 clic.

## [1.7.0] - 2026-11-23

### Aggiunto
- **Anteprima integrata per Archivio e Allegati Diario** (`js/preview.js`): finestra dedicata per visualizzare inline **PDF**, **Word** (`.docx`), **Excel / CSV** (`.xlsx`, `.xlsm`, `.csv` con schede multi-foglio), **TXT/JSON/MD/XML**, **HTML** e **Immagini** senza dipendenze esterne.
- **Azioni dalla finestra di anteprima**: pulsanti **`🚀 Apri con app`** e **`💾 Salva con nome`** (`showSaveFilePicker` con scelta manuale di percorso e nome, più fallback download).
- **Persistenza ultima cartella collegata**: memorizzazione automatica dell'ultimo nome/handle cartella (`savedFolderName`) con riconnessione in 1 clic dalla barra superiore.

### Migliorato
- **Popup Ricerca Parallela persistente**: il popup rimane aperto sopra l'app (`z-index: 50`) e sotto dettaglio Diario (`z-index: 60`) / anteprima Documento (`z-index: 70`), chiudendosi solo su comando esplicito dell'utente.

## [1.6.0] - 2026-11-23

### Aggiunto
- **PWA completa (lettura e scrittura)**: migrato il progetto principale su PWA con supporto File System Access API (`readwrite`) e IndexedDB offline, eliminando il progetto desktop Windows.
- **Ricerca globale superiore con popup parallelo**: barra di ricerca unificata in alto che apre un popup con i risultati affiancati di **Archivio Documenti** e **Diario / Agenda** (clic per aprire direttamente la corrispondenza, pulsante `Chiudi` dedicato).
- **Note pronte per il Diario**: gestione su tabella separata (`Diario/note_pronte.json` e IndexedDB `quickNotes`) con inserimento rapido tramite chip (es. `"Listino cavi aggiornato"`).
- **Service Worker network-first (`memobam-pwa-v1.6.0`)**: aggiornamento automatico immediato quando online con fallback offline.

## [1.5.0] - 2026-11-20

### Aggiunto
- **QR Code PWA & Credit in barra superiore**: aggiunto il pulsante `by Bruno Astemio • 📱 PWA` con anteprima QR cliccabile che apre la finestra ingrandita per accedere rapidamente alla PWA di sola lettura (`https://ambruno1968.github.io/MemoBamPWA/`).
- **Controllo aggiornamenti automatico all'avvio**: `UpdateService` verifica le release su GitHub all'avvio dell'applicazione e, se disponibile una nuova versione, propone il download, la sostituzione dei file e il riavvio automatico.
- **Distribuzione organizzata**: aggiunti `publish-dist.ps1` (genera pacchetto `dist/MemoBam-vX.Y.Z-win-x64.zip`) e il workflow GitHub Actions `.github/workflows/release.yml` per il rilascio automatico su tag `v*`.

## [1.4.0] - 2026-11-20

### Aggiunto
- **Filtro allegati Diario in Archivio Documenti**: aggiunta la spunta **`Escludi allegati provenienti dal Diario`** (attiva di default) nella barra di ricerca di **Archivio Documenti**, per scegliere rapidamente se mostrare o nascondere i documenti collegati alle righe del Diario.

## [1.3.0] - 2026-11-20

### Aggiunto
- **Allegati del Diario visibili nell'Archivio Documenti**: gli allegati collegati alle righe del Diario compaiono ora anche in **Archivio Documenti** (e nella ricerca) con il badge **`📓 Diario`** e il riferimento alla riga di appartenenza.
- **Aggancio allegati alla nota in stesura**: trascinando file nella zona Drag & Drop mentre stai scrivendo una nuova nota del Diario, gli allegati vengono agganciati alla bozza corrente senza creare righe extra e salvati insieme alla nota al clic su **`💾 Salva`**.

## [1.2.0] - 2026-11-20

### Aggiunto
- **Note ricche e formattazione nel Diario**: campo note multi-riga con tasto `💾 Salva`, finestra dedicata di lettura/modifica (`DiaryDetailWindow`), barra di formattazione (`B` grassetto, `I` corsivo, `• Elenco`, `☑ Spunta` secondaria non ripetibile sulla stessa riga).
- **Allegati collegati alle righe del Diario**: drag & drop diretto sulle righe o pulsante `📎 Allega` con salvataggio in `Diario\Allegati\`, ricerca per allegato ed eliminazione sincronizzata.
- **Colori pastello alternati** sulle righe del Diario (con palette dedicata per tema chiaro e tema scuro).
- **Tema Chiaro / Scuro** (`🌙 Scuro` / `☀️ Chiaro`) salvato nelle impostazioni, con nuova palette Indigo/Slate moderna e sfondo filigrana leggero e trasparente.
- **Icona ufficiale MemoBam** multi-risoluzione (`Assets\memobam.ico`).

### Risolto
- Supporto multi-monitor completo per la modalità **Sfondo** (senza riposizionamento forzato sullo schermo principale) e spostamento libero del mini-riquadro Drag & Drop.

## [1.1.0] - 2026-11-20

### Aggiunto
- **Spunta "Fatto" su ogni riga**: aggiunta una casella di spunta (attiva di default) sia nelle schede dell'**Archivio Documenti** sia nelle righe del **Diario Giornaliero** (`- [x]` / `- [ ]` nei file Markdown). Togliendo la spunta, la riga viene evidenziata in ambra per ricordare di completarla.
- **Alert in alto per elementi non spuntati**: barra di avviso dedicata che mostra il conteggio di documenti e attività da terminare, con elenco espandibile e pulsanti rapidi **Apri** (apre il documento o porta al giorno del diario) e **✓ Fatto**.

## [1.0.0] - 2026-11-20

### Aggiunto
- **Archivio Documenti Drag & Drop**: trascinamento di file singoli, multipli o cartelle dalla Scrivania o da Esplora File con creazione automatica della scheda con data (`dd/MM/yyyy`) e ora (`HH:mm:ss`).
- **Organizzazione fisica su disco**: salvataggio ordinato in sottocartelle mensili (`YYYY-MM`) con indice `archivio_memobam.json` e gestione automatica dei nomi duplicati.
- **Ricerca veloce**: filtro istantaneo su titolo, nome file originale, note, data e ora, più filtro calendario (`DatePicker`).
- **Gestione schede**: apertura diretta con doppio clic o pulsante `Apri`, selezione in Esplora File (`Cartella`), modifica di titolo e note (`EditItemWindow`) ed eliminazione con conferma.
- **Diario Giornaliero**: sezione dedicata (`Diario\`) con selezione automatica della data odierna, registrazione rapida con orario automatico (`HH:mm:ss`), ricerca multi-giorno ed esportazione automatica in file Markdown giornalieri (`Diario_YYYY-MM-DD.md`).
- **Modalità di ancoraggio e finestra**:
  - `Finestra`: finestra ridimensionabile con barra superiore personalizzata (`WindowChrome`).
  - `⬇ Basso`, `⬅ Sx`, `➡ Dx`: ancoraggio ai bordi dello schermo allineato a `SystemParameters.WorkArea`.
  - `👁️ Scomparsa`: barra laterale/inferiore a scomparsa automatica (attiva di default su `➡ Dx`), espandibile al passaggio del mouse o durante il drag & drop.
  - `📌 Sfondo`: mantiene ancorato e semitrasparente il solo riquadro Drag & Drop sullo sfondo, aprendo la finestra completa al suo utilizzo.
- **Percorso personalizzabile**: pulsante `Cambia...` per scegliere la cartella principale (salvata in `%LocalAppData%\MemoBam\settings.json`), con percorso predefinito su OneDrive.
