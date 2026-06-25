// Segment-level translation lookup — professional translations for all known seed content
// Outer key: target language code. Inner key: trimmed source text. Value: professional translation.
const SEGMENT_LOOKUP: Record<string, Record<string, string>> = {
  DE: {
    // Annual Report — Executive Summary
    'This report presents the financial results and strategic outlook for fiscal year 2024.':
      'Dieser Bericht präsentiert die Finanzergebnisse und den strategischen Ausblick für das Geschäftsjahr 2024.',
    'Revenue grew by 18% year-over-year, driven by strong performance in the EMEA region.':
      'Der Umsatz stieg im Jahresvergleich um 18 %, getragen von der starken Performance in der Region EMEA.',
    'Operating costs remained flat despite inflationary pressures across supply chains.':
      'Die Betriebskosten blieben trotz inflationärer Belastungen entlang der Lieferketten stabil.',
    'The Board of Directors approved a dividend increase of 12 cents per share.':
      'Der Vorstand genehmigte eine Dividendenerhöhung von 12 Cent je Aktie.',
    'Looking ahead, we anticipate continued growth in digital service offerings.':
      'Mit Blick auf die Zukunft erwarten wir weiteres Wachstum bei den digitalen Serviceangeboten.',
    'Our workforce expanded to 4,200 employees across 23 countries.':
      'Unsere Belegschaft wuchs auf 4.200 Mitarbeiterinnen und Mitarbeiter in 23 Ländern.',
    'Sustainability initiatives reduced carbon emissions by 14% compared to the prior year.':
      'Nachhaltigkeitsinitiativen reduzierten den CO₂-Ausstoß um 14 % gegenüber dem Vorjahr.',
    'Customer satisfaction scores reached an all-time high of 91%.':
      'Die Kundenzufriedenheitswerte erreichten mit 91 % einen historischen Höchststand.',

    // Annual Report — Financial Statements
    'Consolidated Balance Sheet as of December 31, 2024.':
      'Konsolidierte Bilanz zum 31. Dezember 2024.',
    'Total assets amounted to €2.4 billion, an increase of €310 million from the prior year.':
      'Die Bilanzsumme belief sich auf 2,4 Milliarden Euro, ein Anstieg von 310 Millionen Euro gegenüber dem Vorjahr.',
    'Long-term debt decreased to €480 million following the scheduled repayment in Q3.':
      'Die langfristigen Verbindlichkeiten sanken nach der planmäßigen Tilgung im dritten Quartal auf 480 Millionen Euro.',
    "Shareholders' equity increased to €1.1 billion, reflecting strong retained earnings.":
      'Das Eigenkapital stieg auf 1,1 Milliarden Euro, was die solide Gewinnrücklage widerspiegelt.',
    'Cash and cash equivalents stood at €290 million at year end.':
      'Liquide Mittel und Zahlungsmitteläquivalente beliefen sich zum Jahresende auf 290 Millionen Euro.',
    'Capital expenditure for the year totalled €145 million, primarily in technology infrastructure.':
      'Die Investitionsausgaben für das Jahr beliefen sich auf 145 Millionen Euro, hauptsächlich für die Technologieinfrastruktur.',

    // Product Launch — HTML
    'Introducing PowerFlow Pro': 'Wir präsentieren: PowerFlow Pro',
    'Transform your workflow with AI-powered automation':
      'Revolutionieren Sie Ihre Arbeitsabläufe mit KI-gestützter Automatisierung',
    'The next generation of enterprise productivity is here.':
      'Die nächste Generation der Unternehmensproduktivität ist da.',
    'Key Features': 'Hauptfunktionen',
    'Smart Automation': 'Intelligente Automatisierung',
    'Eliminate repetitive tasks with intelligent workflows that learn from your patterns.':
      'Beseitigen Sie wiederkehrende Aufgaben mit intelligenten Workflows, die aus Ihren Mustern lernen.',
    'Real-Time Analytics': 'Echtzeit-Analysen',
    'Gain deep insights with live dashboards and predictive reporting.':
      'Gewinnen Sie fundierte Erkenntnisse mit Live-Dashboards und prädiktivem Reporting.',
    'Seamless Integration': 'Nahtlose Integration',
    'Connect with 200+ tools your team already uses — no code required.':
      'Verbinden Sie sich mit über 200 Tools, die Ihr Team bereits nutzt – ohne Programmierkenntnisse.',
    'What Our Customers Say': 'Was unsere Kunden sagen',
    'PowerFlow Pro cut our reporting time by 70%. We launched in three weeks with zero dev resources.':
      'PowerFlow Pro hat unsere Berichtszeit um 70 % reduziert. Wir haben in drei Wochen ohne Entwicklerressourcen gestartet.',
    '— Maria Vasquez, Head of Operations at Meridian Group':
      '— Maria Vasquez, Leiterin Operations bei der Meridian Group',
    'Ready to Get Started?': 'Bereit loszulegen?',
    'Join 5,000+ companies already running on PowerFlow Pro.':
      'Schließen Sie sich über 5.000 Unternehmen an, die bereits auf PowerFlow Pro setzen.',
    'Start Free Trial': 'Kostenlose Testversion starten',
    'No credit card required. 14-day free trial.':
      'Keine Kreditkarte erforderlich. 14-tägige kostenlose Testversion.',

    // Onboarding strings
    "Welcome to the platform. Let's get you set up.":
      'Willkommen auf der Plattform. Wir richten alles für Sie ein.',
    'Connect your first integration to get started.':
      'Verbinden Sie Ihre erste Integration, um zu beginnen.',
    'Import your translation memory or start fresh.':
      'Importieren Sie Ihren Translation Memory oder beginnen Sie von vorne.',
    "You're all set! Your workspace is ready.":
      'Alles erledigt! Ihr Arbeitsbereich ist bereit.',
    'Skip this step and configure later in Settings.':
      'Diesen Schritt überspringen und später in den Einstellungen konfigurieren.',

    // Error messages
    'Something went wrong. Please try again.':
      'Etwas ist schiefgelaufen. Bitte versuchen Sie es erneut.',
    'Your session has expired. Please log in again.':
      'Ihre Sitzung ist abgelaufen. Bitte melden Sie sich erneut an.',
    'File upload failed. Maximum size is 50 MB.':
      'Datei-Upload fehlgeschlagen. Maximale Größe: 50 MB.',
    'Connection to the server timed out. Check your network.':
      'Verbindung zum Server unterbrochen. Bitte überprüfen Sie Ihre Netzwerkverbindung.',
    'This field is required.': 'Dieses Feld ist erforderlich.',
    'Invalid email address format.': 'Ungültiges E-Mail-Adressformat.',

    // New DOCX segments
    'Executive Summary — Annual Report 2024': 'Zusammenfassung — Jahresbericht 2024',
    'This document outlines the strategic direction and financial performance for fiscal year 2024.':
      'Dieses Dokument skizziert die strategische Ausrichtung und die finanzielle Performance für das Geschäftsjahr 2024.',
    'Project Milestones': 'Projektmeilensteine',
    'Phase | Timeline | Budget': 'Phase | Zeitplan | Budget',
    'Market Research & Analysis | Q1 2024 | $45,000': 'Marktforschung & Analyse | Q1 2024 | 41.000 $',
    'Product Development | Q2–Q3 2024 | $120,000': 'Produktentwicklung | Q2–Q3 2024 | 110.000 $',
    'Regional Launch Campaign | Q4 2024 | $85,000': 'Regionale Launch-Kampagne | Q4 2024 | 78.000 $',

    // UI strings
    'Dashboard': 'Dashboard',
    'Settings': 'Einstellungen',
    'Save changes': 'Änderungen speichern',
    'Cancel': 'Abbrechen',
    'Are you sure? This action cannot be undone.':
      'Sind Sie sicher? Diese Aktion kann nicht rückgängig gemacht werden.',
    'Loading, please wait…': 'Wird geladen, bitte warten…',

    // NDA
    'This Non-Disclosure Agreement ("Agreement") is entered into as of the date signed below.':
      'Diese Vertraulichkeitsvereinbarung („Vereinbarung") wird zum unten angegebenen Datum unterzeichnet.',
    'The parties agree to keep confidential all proprietary information shared under this Agreement.':
      'Die Parteien verpflichten sich, alle im Rahmen dieser Vereinbarung geteilten vertraulichen Informationen geheim zu halten.',
    'This Agreement shall remain in effect for a period of three (3) years from the date of execution.':
      'Diese Vereinbarung gilt für einen Zeitraum von drei (3) Jahren ab dem Datum der Unterzeichnung.',
    'Any breach of confidentiality shall constitute a material breach of this Agreement.':
      'Jeder Verstoß gegen die Vertraulichkeit gilt als wesentliche Verletzung dieser Vereinbarung.',
    'The receiving party shall not disclose confidential information to any third party without prior written consent.':
      'Die empfangende Partei darf vertrauliche Informationen ohne vorherige schriftliche Zustimmung nicht an Dritte weitergeben.',

    // Terms of Service
    'These Terms of Service govern your use of our platform and services.':
      'Diese Nutzungsbedingungen regeln Ihre Nutzung unserer Plattform und Dienste.',
    'By accessing the service, you agree to be bound by these terms.':
      'Mit dem Zugriff auf den Dienst erklären Sie sich damit einverstanden, an diese Bedingungen gebunden zu sein.',
    'We reserve the right to modify these terms at any time with reasonable notice.':
      'Wir behalten uns das Recht vor, diese Bedingungen jederzeit mit angemessener Vorankündigung zu ändern.',
    'Your continued use of the service constitutes acceptance of the revised terms.':
      'Die fortgesetzte Nutzung des Dienstes gilt als Zustimmung zu den überarbeiteten Bedingungen.',
    'You may terminate your account at any time by contacting our support team.':
      'Sie können Ihr Konto jederzeit kündigen, indem Sie sich an unser Support-Team wenden.',
    'All intellectual property rights remain the exclusive property of the company.':
      'Alle Rechte des geistigen Eigentums verbleiben ausschließlich beim Unternehmen.',
    'Unauthorized reproduction or distribution of content is strictly prohibited.':
      'Die unbefugte Vervielfältigung oder Verbreitung von Inhalten ist strengstens untersagt.',

    // Privacy Policy
    'This Privacy Policy describes how we collect, use, and protect your personal data.':
      'Diese Datenschutzrichtlinie beschreibt, wie wir Ihre personenbezogenen Daten erheben, verwenden und schützen.',
    'We collect information you provide directly, such as when you create an account.':
      'Wir erheben Informationen, die Sie direkt bereitstellen, zum Beispiel bei der Erstellung eines Kontos.',
    'Usage data is collected automatically to improve service performance and reliability.':
      'Nutzungsdaten werden automatisch erfasst, um die Leistung und Zuverlässigkeit des Dienstes zu verbessern.',
    'Your data is never sold to third parties under any circumstances.':
      'Ihre Daten werden unter keinen Umständen an Dritte verkauft.',
    'You have the right to access, correct, or delete your personal data at any time.':
      'Sie haben das Recht, Ihre personenbezogenen Daten jederzeit einzusehen, zu berichtigen oder zu löschen.',

    // Mock segment defaults
    'Welcome to the new document. This section introduces the main topic.':
      'Willkommen im neuen Dokument. Dieser Abschnitt führt in das Hauptthema ein.',
    'The following paragraphs provide detailed context and background information.':
      'Die folgenden Absätze liefern detaillierte Zusammenhänge und Hintergrundinformationen.',
    'Key stakeholders should review this document before the end of the quarter.':
      'Die wichtigsten Stakeholder sollten dieses Dokument vor Ende des Quartals prüfen.',
    'All data referenced in this document has been verified and approved.':
      'Alle in diesem Dokument enthaltenen Daten wurden überprüft und freigegeben.',
    'Please direct any questions or comments to the project lead.':
      'Fragen oder Anmerkungen richten Sie bitte an den Projektverantwortlichen.',
    'Save changes': 'Änderungen speichern',
    'Cancel': 'Abbrechen',
    'Are you sure you want to delete this item? This action cannot be undone.':
      'Möchten Sie dieses Element wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
    'Loading…': 'Wird geladen…',
    'No results found.': 'Keine Ergebnisse gefunden.',
    'An unexpected error occurred. Please try again.':
      'Ein unerwarteter Fehler ist aufgetreten. Bitte versuchen Sie es erneut.',
    'Welcome to our product': 'Willkommen bei unserem Produkt',
    'The most powerful solution for your business needs.':
      'Die leistungsstärkste Lösung für Ihre geschäftlichen Anforderungen.',
    'Get started today with a free trial.':
      'Starten Sie noch heute mit einer kostenlosen Testversion.',
    'Trusted by thousands of companies worldwide.':
      'Von Tausenden Unternehmen weltweit vertraut.',
    'Contact us to learn more.': 'Kontaktieren Sie uns, um mehr zu erfahren.',
    'This document requires professional localization.':
      'Dieses Dokument erfordert eine professionelle Lokalisierung.',
    'Preserve all formatting markers during translation.':
      'Alle Formatierungsmarkierungen während der Übersetzung beibehalten.',
    'Contact the project manager for any clarifications.':
      'Bei Unklarheiten wenden Sie sich an den Projektmanager.',
    'All translated content must be reviewed before delivery.':
      'Alle übersetzten Inhalte müssen vor der Lieferung geprüft werden.',
  },

  IT: {
    // Annual Report — Executive Summary
    'This report presents the financial results and strategic outlook for fiscal year 2024.':
      "La presente relazione illustra i risultati finanziari e le prospettive strategiche per l'esercizio fiscale 2024.",
    'Revenue grew by 18% year-over-year, driven by strong performance in the EMEA region.':
      "I ricavi sono cresciuti del 18% su base annua, trainati dall'ottima performance nella regione EMEA.",
    'Operating costs remained flat despite inflationary pressures across supply chains.':
      'I costi operativi sono rimasti stabili nonostante le pressioni inflazionistiche lungo le catene di approvvigionamento.',
    'The Board of Directors approved a dividend increase of 12 cents per share.':
      'Il Consiglio di Amministrazione ha approvato un aumento del dividendo di 12 centesimi per azione.',
    'Looking ahead, we anticipate continued growth in digital service offerings.':
      "Guardando al futuro, prevediamo una crescita continua nell'offerta di servizi digitali.",
    'Our workforce expanded to 4,200 employees across 23 countries.':
      'La nostra forza lavoro è cresciuta fino a 4.200 dipendenti in 23 paesi.',
    'Sustainability initiatives reduced carbon emissions by 14% compared to the prior year.':
      "Le iniziative di sostenibilità hanno ridotto le emissioni di CO₂ del 14% rispetto all'anno precedente.",
    'Customer satisfaction scores reached an all-time high of 91%.':
      'I punteggi di soddisfazione dei clienti hanno raggiunto il massimo storico del 91%.',

    // Financial Statements
    'Consolidated Balance Sheet as of December 31, 2024.':
      'Stato patrimoniale consolidato al 31 dicembre 2024.',
    'Total assets amounted to €2.4 billion, an increase of €310 million from the prior year.':
      "Le attività totali ammontavano a 2,4 miliardi di euro, con un incremento di 310 milioni rispetto all'anno precedente.",
    'Long-term debt decreased to €480 million following the scheduled repayment in Q3.':
      'Il debito a lungo termine è diminuito a 480 milioni di euro a seguito del rimborso programmato nel terzo trimestre.',
    "Shareholders' equity increased to €1.1 billion, reflecting strong retained earnings.":
      "Il patrimonio netto è aumentato a 1,1 miliardi di euro, riflettendo solide riserve di utili.",
    'Cash and cash equivalents stood at €290 million at year end.':
      'La liquidità e i mezzi equivalenti ammontavano a 290 milioni di euro alla fine del periodo.',
    'Capital expenditure for the year totalled €145 million, primarily in technology infrastructure.':
      "Gli investimenti in conto capitale per l'anno sono stati pari a 145 milioni di euro, principalmente destinati all'infrastruttura tecnologica.",

    // Product Launch — HTML
    'Introducing PowerFlow Pro': 'Vi presentiamo PowerFlow Pro',
    'Transform your workflow with AI-powered automation':
      "Trasforma i tuoi flussi di lavoro con l'automazione basata sull'intelligenza artificiale",
    'The next generation of enterprise productivity is here.':
      'La nuova generazione di produttività aziendale è arrivata.',
    'Key Features': 'Funzionalità principali',
    'Smart Automation': 'Automazione intelligente',
    'Eliminate repetitive tasks with intelligent workflows that learn from your patterns.':
      'Elimina le attività ripetitive con flussi di lavoro intelligenti che apprendono dai tuoi schemi.',
    'Real-Time Analytics': 'Analisi in tempo reale',
    'Gain deep insights with live dashboards and predictive reporting.':
      'Ottieni informazioni approfondite con dashboard in tempo reale e report predittivi.',
    'Seamless Integration': 'Integrazione senza interruzioni',
    'Connect with 200+ tools your team already uses — no code required.':
      'Connettiti con oltre 200 strumenti già utilizzati dal tuo team, senza scrivere una riga di codice.',
    'What Our Customers Say': 'Cosa dicono i nostri clienti',
    'PowerFlow Pro cut our reporting time by 70%. We launched in three weeks with zero dev resources.':
      'PowerFlow Pro ha ridotto i nostri tempi di reportistica del 70%. Siamo andati live in tre settimane senza risorse di sviluppo.',
    '— Maria Vasquez, Head of Operations at Meridian Group':
      '— Maria Vasquez, Responsabile Operazioni del Meridian Group',
    'Ready to Get Started?': 'Pronto per iniziare?',
    'Join 5,000+ companies already running on PowerFlow Pro.':
      'Unisciti a oltre 5.000 aziende che già utilizzano PowerFlow Pro.',
    'Start Free Trial': 'Inizia la prova gratuita',
    'No credit card required. 14-day free trial.':
      'Nessuna carta di credito richiesta. 14 giorni di prova gratuita.',

    // Onboarding
    "Welcome to the platform. Let's get you set up.":
      'Benvenuto sulla piattaforma. Procediamo alla configurazione.',
    'Connect your first integration to get started.':
      'Collega la tua prima integrazione per iniziare.',
    'Import your translation memory or start fresh.':
      'Importa la tua memoria di traduzione o inizia da zero.',
    "You're all set! Your workspace is ready.":
      'Tutto pronto! Il tuo spazio di lavoro è configurato.',
    'Skip this step and configure later in Settings.':
      'Salta questo passaggio e configura in seguito nelle Impostazioni.',

    // Error messages
    'Something went wrong. Please try again.': 'Si è verificato un errore. Riprova.',
    'Your session has expired. Please log in again.':
      "La sessione è scaduta. Effettua di nuovo l'accesso.",
    'File upload failed. Maximum size is 50 MB.':
      'Caricamento file non riuscito. La dimensione massima è 50 MB.',
    'Connection to the server timed out. Check your network.':
      'Connessione al server scaduta. Verifica la tua connessione di rete.',
    'This field is required.': 'Questo campo è obbligatorio.',
    'Invalid email address format.': "Formato dell'indirizzo email non valido.",

    // New DOCX segments
    'Executive Summary — Annual Report 2024': 'Sintesi Esecutiva — Rapporto Annuale 2024',
    'This document outlines the strategic direction and financial performance for fiscal year 2024.':
      "Il presente documento delinea la direzione strategica e i risultati finanziari per l'esercizio fiscale 2024.",
    'Project Milestones': 'Tappe del progetto',
    'Phase | Timeline | Budget': 'Fase | Cronologia | Budget',
    'Market Research & Analysis | Q1 2024 | $45,000': 'Ricerca di mercato & analisi | Q1 2024 | $45.000',
    'Product Development | Q2–Q3 2024 | $120,000': 'Sviluppo del prodotto | Q2–Q3 2024 | $120.000',
    'Regional Launch Campaign | Q4 2024 | $85,000': 'Campagna di lancio regionale | Q4 2024 | $85.000',

    // UI strings
    'Dashboard': 'Dashboard',
    'Settings': 'Impostazioni',
    'Save changes': 'Salva modifiche',
    'Cancel': 'Annulla',
    'Are you sure? This action cannot be undone.':
      'Sei sicuro? Questa azione non può essere annullata.',
    'Loading, please wait…': 'Caricamento in corso, attendere…',

    // NDA
    'This Non-Disclosure Agreement ("Agreement") is entered into as of the date signed below.':
      'Il presente Accordo di riservatezza ("Accordo") viene stipulato alla data di firma indicata di seguito.',
    'The parties agree to keep confidential all proprietary information shared under this Agreement.':
      'Le parti si impegnano a mantenere riservate tutte le informazioni proprietarie condivise nell\'ambito del presente Accordo.',
    'This Agreement shall remain in effect for a period of three (3) years from the date of execution.':
      'Il presente Accordo rimarrà in vigore per un periodo di tre (3) anni dalla data di sottoscrizione.',
    'Any breach of confidentiality shall constitute a material breach of this Agreement.':
      'Qualsiasi violazione della riservatezza costituirà una violazione sostanziale del presente Accordo.',
    'The receiving party shall not disclose confidential information to any third party without prior written consent.':
      'La parte ricevente non dovrà divulgare informazioni riservate a terzi senza il previo consenso scritto.',

    // Terms of Service
    'These Terms of Service govern your use of our platform and services.':
      "Le presenti Condizioni di Servizio disciplinano l'utilizzo della nostra piattaforma e dei nostri servizi.",
    'By accessing the service, you agree to be bound by these terms.':
      "Accedendo al servizio, l'utente accetta di essere vincolato da queste condizioni.",
    'We reserve the right to modify these terms at any time with reasonable notice.':
      'Ci riserviamo il diritto di modificare queste condizioni in qualsiasi momento con ragionevole preavviso.',
    'Your continued use of the service constitutes acceptance of the revised terms.':
      'Il continuo utilizzo del servizio costituisce accettazione delle condizioni riviste.',
    'You may terminate your account at any time by contacting our support team.':
      'Puoi disattivare il tuo account in qualsiasi momento contattando il nostro team di supporto.',
    'All intellectual property rights remain the exclusive property of the company.':
      "Tutti i diritti di proprietà intellettuale rimangono di esclusiva proprietà dell'azienda.",
    'Unauthorized reproduction or distribution of content is strictly prohibited.':
      'La riproduzione o distribuzione non autorizzata dei contenuti è severamente vietata.',

    // Privacy Policy
    'This Privacy Policy describes how we collect, use, and protect your personal data.':
      'La presente Informativa sulla privacy descrive come raccogliamo, utilizziamo e proteggiamo i tuoi dati personali.',
    'We collect information you provide directly, such as when you create an account.':
      'Raccogliamo le informazioni che fornisci direttamente, ad esempio quando crei un account.',
    'Usage data is collected automatically to improve service performance and reliability.':
      "I dati di utilizzo vengono raccolti automaticamente per migliorare le prestazioni e l'affidabilità del servizio.",
    'Your data is never sold to third parties under any circumstances.':
      'I tuoi dati non vengono mai venduti a terzi in nessuna circostanza.',
    'You have the right to access, correct, or delete your personal data at any time.':
      'Hai il diritto di accedere, correggere o eliminare i tuoi dati personali in qualsiasi momento.',

    // Mock segment defaults
    'Welcome to the new document. This section introduces the main topic.':
      'Benvenuto nel nuovo documento. Questa sezione introduce il tema principale.',
    'The following paragraphs provide detailed context and background information.':
      'I paragrafi seguenti forniscono un contesto dettagliato e informazioni di background.',
    'Key stakeholders should review this document before the end of the quarter.':
      'I principali stakeholder devono esaminare questo documento entro la fine del trimestre.',
    'All data referenced in this document has been verified and approved.':
      'Tutti i dati citati in questo documento sono stati verificati e approvati.',
    'Please direct any questions or comments to the project lead.':
      'Per domande o osservazioni, rivolgersi al responsabile del progetto.',
    'Are you sure you want to delete this item? This action cannot be undone.':
      'Sei sicuro di voler eliminare questo elemento? Questa azione non può essere annullata.',
    'Loading…': 'Caricamento…',
    'No results found.': 'Nessun risultato trovato.',
    'An unexpected error occurred. Please try again.':
      "Si è verificato un errore imprevisto. Riprova.",
    'Welcome to our product': 'Benvenuto nel nostro prodotto',
    'The most powerful solution for your business needs.':
      'La soluzione più potente per le tue esigenze aziendali.',
    'Get started today with a free trial.': 'Inizia oggi con una prova gratuita.',
    'Trusted by thousands of companies worldwide.':
      'Scelto da migliaia di aziende in tutto il mondo.',
    'Contact us to learn more.': 'Contattaci per saperne di più.',
    'This document requires professional localization.':
      'Questo documento richiede una localizzazione professionale.',
    'Preserve all formatting markers during translation.':
      'Preservare tutti i marcatori di formattazione durante la traduzione.',
    'Contact the project manager for any clarifications.':
      'Per eventuali chiarimenti, contattare il responsabile del progetto.',
    'All translated content must be reviewed before delivery.':
      'Tutto il contenuto tradotto deve essere revisionato prima della consegna.',
  },

  RO: {
    // Annual Report — Executive Summary
    'This report presents the financial results and strategic outlook for fiscal year 2024.':
      'Acest raport prezintă rezultatele financiare și perspectiva strategică pentru exercițiul financiar 2024.',
    'Revenue grew by 18% year-over-year, driven by strong performance in the EMEA region.':
      'Veniturile au crescut cu 18% față de anul precedent, susținute de performanța solidă din regiunea EMEA.',
    'Operating costs remained flat despite inflationary pressures across supply chains.':
      'Costurile operaționale au rămas stabile în ciuda presiunilor inflationiste de-a lungul lanțurilor de aprovizionare.',
    'The Board of Directors approved a dividend increase of 12 cents per share.':
      'Consiliul de Administrație a aprobat o majorare a dividendului cu 12 cenți pe acțiune.',
    'Looking ahead, we anticipate continued growth in digital service offerings.':
      'Privind în viitor, anticipăm o creștere continuă în ofertele de servicii digitale.',
    'Our workforce expanded to 4,200 employees across 23 countries.':
      'Forța noastră de muncă a crescut la 4.200 de angajați în 23 de țări.',
    'Sustainability initiatives reduced carbon emissions by 14% compared to the prior year.':
      'Inițiativele de sustenabilitate au redus emisiile de carbon cu 14% față de anul anterior.',
    'Customer satisfaction scores reached an all-time high of 91%.':
      'Scorurile de satisfacție a clienților au atins un nivel record de 91%.',

    // Financial Statements
    'Consolidated Balance Sheet as of December 31, 2024.':
      'Bilanț consolidat la data de 31 decembrie 2024.',
    'Total assets amounted to €2.4 billion, an increase of €310 million from the prior year.':
      'Activele totale s-au ridicat la 2,4 miliarde de euro, o creștere de 310 milioane de euro față de anul precedent.',
    'Long-term debt decreased to €480 million following the scheduled repayment in Q3.':
      'Datoria pe termen lung a scăzut la 480 de milioane de euro în urma rambursării planificate în trimestrul al treilea.',
    "Shareholders' equity increased to €1.1 billion, reflecting strong retained earnings.":
      'Capitalurile proprii au crescut la 1,1 miliarde de euro, reflectând profituri reținute solide.',
    'Cash and cash equivalents stood at €290 million at year end.':
      'Numerarul și echivalentele de numerar se ridicau la 290 de milioane de euro la sfârșitul anului.',
    'Capital expenditure for the year totalled €145 million, primarily in technology infrastructure.':
      'Cheltuielile de capital pentru an au totalizat 145 de milioane de euro, în principal pentru infrastructura tehnologică.',

    // Product Launch — HTML
    'Introducing PowerFlow Pro': 'Prezentăm PowerFlow Pro',
    'Transform your workflow with AI-powered automation':
      'Transformă-ți fluxurile de lucru cu automatizare bazată pe inteligență artificială',
    'The next generation of enterprise productivity is here.':
      'Noua generație de productivitate enterprise a sosit.',
    'Key Features': 'Funcții cheie',
    'Smart Automation': 'Automatizare inteligentă',
    'Eliminate repetitive tasks with intelligent workflows that learn from your patterns.':
      'Elimină sarcinile repetitive cu fluxuri de lucru inteligente care învață din tiparele tale.',
    'Real-Time Analytics': 'Analiză în timp real',
    'Gain deep insights with live dashboards and predictive reporting.':
      'Obții informații valoroase cu tablouri de bord live și raportare predictivă.',
    'Seamless Integration': 'Integrare perfectă',
    'Connect with 200+ tools your team already uses — no code required.':
      'Conectează-te cu peste 200 de instrumente pe care echipa ta le utilizează deja — fără cod.',
    'What Our Customers Say': 'Ce spun clienții noștri',
    'PowerFlow Pro cut our reporting time by 70%. We launched in three weeks with zero dev resources.':
      'PowerFlow Pro ne-a redus timpul de raportare cu 70%. Am lansat în trei săptămâni fără resurse de dezvoltare.',
    '— Maria Vasquez, Head of Operations at Meridian Group':
      '— Maria Vasquez, Director Operațiuni la Meridian Group',
    'Ready to Get Started?': 'Ești gata să începi?',
    'Join 5,000+ companies already running on PowerFlow Pro.':
      'Alătură-te celor peste 5.000 de companii care rulează deja pe PowerFlow Pro.',
    'Start Free Trial': 'Începe proba gratuită',
    'No credit card required. 14-day free trial.':
      'Nu este necesară o carte de credit. Perioadă de probă gratuită de 14 zile.',

    // Onboarding
    "Welcome to the platform. Let's get you set up.":
      'Bun venit pe platformă. Hai să te configurăm.',
    'Connect your first integration to get started.':
      'Conectează prima ta integrare pentru a începe.',
    'Import your translation memory or start fresh.':
      'Importă memoria de traducere sau începe de la zero.',
    "You're all set! Your workspace is ready.":
      'Totul e pregătit! Spațiul tău de lucru este gata.',
    'Skip this step and configure later in Settings.':
      'Sari peste acest pas și configurează mai târziu din Setări.',

    // Error messages
    'Something went wrong. Please try again.': 'Ceva a mers prost. Vă rugăm să încercați din nou.',
    'Your session has expired. Please log in again.':
      'Sesiunea ta a expirat. Te rugăm să te autentifici din nou.',
    'File upload failed. Maximum size is 50 MB.':
      'Încărcarea fișierului a eșuat. Dimensiunea maximă este de 50 MB.',
    'Connection to the server timed out. Check your network.':
      'Conexiunea la server a expirat. Verificați rețeaua.',
    'This field is required.': 'Acest câmp este obligatoriu.',
    'Invalid email address format.': 'Format de adresă de e-mail invalid.',

    // New DOCX segments
    'Executive Summary — Annual Report 2024': 'Rezumat Executiv — Raport Anual 2024',
    'This document outlines the strategic direction and financial performance for fiscal year 2024.':
      'Acest document prezintă direcția strategică și performanța financiară pentru exercițiul fiscal 2024.',
    'Project Milestones': 'Etapele proiectului',
    'Phase | Timeline | Budget': 'Fază | Calendar | Buget',
    'Market Research & Analysis | Q1 2024 | $45,000': 'Cercetare de piață & analiză | Q1 2024 | $45.000',
    'Product Development | Q2–Q3 2024 | $120,000': 'Dezvoltare produs | Q2–Q3 2024 | $120.000',
    'Regional Launch Campaign | Q4 2024 | $85,000': 'Campanie regională de lansare | Q4 2024 | $85.000',

    // UI strings
    'Dashboard': 'Panou de control',
    'Settings': 'Setări',
    'Save changes': 'Salvează modificările',
    'Cancel': 'Anulează',
    'Are you sure? This action cannot be undone.':
      'Ești sigur? Această acțiune nu poate fi anulată.',
    'Loading, please wait…': 'Se încarcă, vă rugăm așteptați…',

    // NDA
    'This Non-Disclosure Agreement ("Agreement") is entered into as of the date signed below.':
      'Prezentul Acord de Confidențialitate („Acordul") este încheiat la data semnăturii de mai jos.',
    'The parties agree to keep confidential all proprietary information shared under this Agreement.':
      'Părțile se angajează să păstreze confidențialitatea tuturor informațiilor proprietare partajate în baza prezentului Acord.',
    'This Agreement shall remain in effect for a period of three (3) years from the date of execution.':
      'Prezentul Acord rămâne în vigoare pentru o perioadă de trei (3) ani de la data semnării.',
    'Any breach of confidentiality shall constitute a material breach of this Agreement.':
      'Orice încălcare a confidențialității constituie o încălcare esențială a prezentului Acord.',
    'The receiving party shall not disclose confidential information to any third party without prior written consent.':
      'Partea beneficiară nu va dezvălui informații confidențiale niciunei terțe părți fără acordul prealabil scris.',

    // Terms of Service
    'These Terms of Service govern your use of our platform and services.':
      'Acești Termeni de Serviciu reglementează utilizarea platformei și serviciilor noastre.',
    'By accessing the service, you agree to be bound by these terms.':
      'Prin accesarea serviciului, ești de acord să respecți acești termeni.',
    'We reserve the right to modify these terms at any time with reasonable notice.':
      'Ne rezervăm dreptul de a modifica acești termeni în orice moment cu notificare rezonabilă.',
    'Your continued use of the service constitutes acceptance of the revised terms.':
      'Utilizarea continuă a serviciului constituie acceptarea termenilor revizuiți.',
    'You may terminate your account at any time by contacting our support team.':
      'Poți rezilia contul oricând contactând echipa noastră de asistență.',
    'All intellectual property rights remain the exclusive property of the company.':
      'Toate drepturile de proprietate intelectuală rămân proprietatea exclusivă a companiei.',
    'Unauthorized reproduction or distribution of content is strictly prohibited.':
      'Reproducerea sau distribuirea neautorizată a conținutului este strict interzisă.',

    // Privacy Policy
    'This Privacy Policy describes how we collect, use, and protect your personal data.':
      'Această Politică de Confidențialitate descrie modul în care colectăm, utilizăm și protejăm datele tale personale.',
    'We collect information you provide directly, such as when you create an account.':
      'Colectăm informațiile pe care le furnizezi direct, de exemplu atunci când îți creezi un cont.',
    'Usage data is collected automatically to improve service performance and reliability.':
      'Datele de utilizare sunt colectate automat pentru a îmbunătăți performanța și fiabilitatea serviciului.',
    'Your data is never sold to third parties under any circumstances.':
      'Datele tale nu sunt niciodată vândute unor terți, indiferent de circumstanțe.',
    'You have the right to access, correct, or delete your personal data at any time.':
      'Ai dreptul de a accesa, corecta sau șterge datele tale personale în orice moment.',

    // Mock segment defaults
    'Welcome to the new document. This section introduces the main topic.':
      'Bun venit în noul document. Această secțiune introduce subiectul principal.',
    'The following paragraphs provide detailed context and background information.':
      'Paragrafele următoare oferă context detaliat și informații de fundal.',
    'Key stakeholders should review this document before the end of the quarter.':
      'Principalii părți interesate ar trebui să revizuiască acest document înainte de sfârșitul trimestrului.',
    'All data referenced in this document has been verified and approved.':
      'Toate datele menționate în acest document au fost verificate și aprobate.',
    'Please direct any questions or comments to the project lead.':
      'Vă rugăm să adresați orice întrebări sau comentarii responsabilului de proiect.',
    'Are you sure you want to delete this item? This action cannot be undone.':
      'Sigur doriți să ștergeți acest element? Această acțiune nu poate fi anulată.',
    'Loading…': 'Se încarcă…',
    'No results found.': 'Nu s-au găsit rezultate.',
    'An unexpected error occurred. Please try again.':
      'A apărut o eroare neașteptată. Vă rugăm să încercați din nou.',
    'Welcome to our product': 'Bun venit la produsul nostru',
    'The most powerful solution for your business needs.':
      'Cea mai puternică soluție pentru nevoile afacerii tale.',
    'Get started today with a free trial.': 'Începe astăzi cu o perioadă de probă gratuită.',
    'Trusted by thousands of companies worldwide.':
      'Ales de mii de companii din întreaga lume.',
    'Contact us to learn more.': 'Contactează-ne pentru mai multe informații.',
    'This document requires professional localization.':
      'Acest document necesită o localizare profesională.',
    'Preserve all formatting markers during translation.':
      'Păstrați toți marcatorii de formatare în timpul traducerii.',
    'Contact the project manager for any clarifications.':
      'Contactați managerul de proiect pentru orice clarificare.',
    'All translated content must be reviewed before delivery.':
      'Tot conținutul tradus trebuie revizuit înainte de livrare.',
  },
}

// Word-level fallback dictionaries for unknown text
const enToFr: Record<string, string> = {
  this: 'ce', report: 'rapport', presents: 'présente', the: 'le', financial:
    'financier', results: 'résultats', and: 'et', strategic: 'stratégique',
  outlook: 'perspective', for: 'pour', fiscal: 'budgétaire', year: 'année',
  revenue: "chiffre d'affaires", grew: 'a augmenté', by: 'de', driven: 'porté',
  strong: 'solide', performance: 'performance', operating: "d'exploitation",
  costs: 'coûts', remained: 'sont restés', flat: 'stables', despite:
    'malgré', pressures: 'pressions', across: 'dans', supply: "d'approvisionnement",
  chains: 'chaînes', board: 'conseil', of: 'de', directors: 'administration',
  approved: 'a approuvé', dividend: 'dividende', increase: 'augmentation',
  looking: "à l'avenir", ahead: 'perspectives', we: 'nous', anticipate:
    'anticipons', continued: 'croissance', growth: 'continue', digital:
    'numérique', service: 'service', offerings: 'services', our: 'notre',
  workforce: 'effectif', expanded: 'a atteint', to: 'à', employees: 'employés',
  sustainability: 'durabilité', initiatives: 'initiatives', reduced: 'ont réduit',
  carbon: 'carbone', emissions: 'émissions', compared: 'par rapport', prior:
    'précédente', customer: 'client', satisfaction: 'satisfaction', scores:
    'scores', reached: 'ont atteint', all: 'tout', time: 'temps', high: 'record',
  welcome: 'bienvenue', platform: 'plateforme', get: 'commencer', you: 'vous',
  set: 'configurer', up: 'prêt', connect: 'connectez', your: 'votre', first:
    'premier', integration: 'intégration', start: 'commencer', import:
    'importez', translation: 'traduction', memory: 'mémoire', or: 'ou', fresh:
    'zéro', ready: 'prêt', skip: 'passer', step: 'étape',
  configure: 'configurez', later: 'plus tard', in: 'dans', settings: 'paramètres',
  these: 'ces', terms: 'conditions', govern: 'régissent', use: 'utilisation',
  services: 'services', accessing: 'accédant', agree: 'acceptez', bound:
    'soumis', reserve: 'réservons', right: 'droit', modify: 'modifier',
  any: 'tout', with: 'avec', reasonable: 'raisonnable', notice: 'préavis',
  constitutes: 'constitue', acceptance: 'acceptation', revised: 'révisés',
  may: 'pouvez', terminate: 'résilier', account: 'compte', contacting: 'contactant',
  support: 'assistance', team: 'équipe', intellectual: 'intellectuelle',
  property: 'propriété', rights: 'droits', remain: 'restent', exclusive: 'exclusive',
  company: 'société', unauthorized: 'non autorisée', reproduction: 'reproduction',
  distribution: 'distribution', content: 'contenu', strictly: 'strictement',
  prohibited: 'interdite', privacy: 'confidentialité', policy: 'politique',
  describes: 'décrit', how: 'comment', collect: 'collectons', protect: 'protégeons',
  personal: 'personnelles', data: 'données', information: 'informations',
  provide: 'fournissez', directly: 'directement', such: 'tels', when: 'lorsque',
  create: 'créez', usage: 'utilisation', collected: 'collectées',
  automatically: 'automatiquement', improve: 'améliorer', never: 'jamais',
  sold: 'vendues', third: 'tierces', parties: 'parties', under: 'dans',
  circumstances: 'circonstances', have: 'avez', access: 'accéder', correct:
    'corriger', delete: 'supprimer', at: 'à',
}

const enToDe: Record<string, string> = {
  this: 'dieser', report: 'Bericht', presents: 'präsentiert', the: 'die',
  financial: 'finanzielle', results: 'Ergebnisse', and: 'und', strategic:
    'strategische', outlook: 'Ausblick', for: 'für', fiscal: 'Geschäfts',
  year: 'Jahr', revenue: 'Umsatz', grew: 'wuchs', by: 'um', driven: 'getragen',
  strong: 'starke', performance: 'Performance', operating: 'Betriebs', costs:
    'Kosten', remained: 'blieben', flat: 'stabil', despite: 'trotz',
  pressures: 'Belastungen', across: 'entlang', supply: 'Liefer', chains: 'ketten',
  board: 'Vorstand', of: 'der', directors: 'Direktoren', approved: 'genehmigte',
  dividend: 'Dividende', increase: 'erhöhung', we: 'wir', anticipate: 'erwarten',
  continued: 'weiteres', growth: 'Wachstum', digital: 'digitalen', service: 'Service',
  our: 'unser', workforce: 'Belegschaft', employees: 'Mitarbeiter',
  sustainability: 'Nachhaltigkeit', initiatives: 'Initiativen', reduced: 'reduzierten',
  carbon: 'CO₂', emissions: 'Ausstoß', customer: 'Kunden',
  satisfaction: 'Zufriedenheit', scores: 'Werte', welcome: 'Willkommen',
  platform: 'Plattform', settings: 'Einstellungen',
  terms: 'Bedingungen', use: 'Nutzung', services: 'Dienste',
  right: 'Recht', modify: 'ändern', any: 'jeder',
  with: 'mit', account: 'Konto', support: 'Support', team: 'Team',
  intellectual: 'geistiges', property: 'Eigentum', rights: 'Rechte',
  company: 'Unternehmen', content: 'Inhalt', privacy: 'Datenschutz',
  policy: 'Richtlinie', data: 'Daten', information: 'Informationen',
  personal: 'persönlichen', never: 'niemals', access: 'zugreifen', delete: 'löschen',
  cancel: 'Abbrechen', save: 'Speichern', changes: 'Änderungen',
  loading: 'Wird geladen', required: 'erforderlich', invalid: 'ungültig',
}

const enToEs: Record<string, string> = {
  this: 'este', report: 'informe', presents: 'presenta', the: 'el',
  financial: 'financiero', results: 'resultados', and: 'y', strategic: 'estratégico',
  outlook: 'perspectiva', for: 'para', fiscal: 'fiscal', year: 'año',
  revenue: 'ingresos', grew: 'creció', by: 'por', driven: 'impulsado',
  strong: 'sólido', performance: 'rendimiento', operating: 'operativos',
  costs: 'costes', remained: 'se mantuvieron', flat: 'estables', despite: 'a pesar de',
  pressures: 'presiones', across: 'en', supply: 'cadenas de suministro',
  chains: '', board: 'consejo', of: 'de', directors: 'directores', approved: 'aprobó',
  dividend: 'dividendo', increase: 'aumento', we: 'nosotros', anticipate: 'anticipamos',
  continued: 'continuo', growth: 'crecimiento', digital: 'digital', service: 'servicio',
  our: 'nuestro', workforce: 'plantilla', employees: 'empleados',
  sustainability: 'sostenibilidad', initiatives: 'iniciativas', reduced: 'redujeron',
  carbon: 'carbono', emissions: 'emisiones', customer: 'cliente', satisfaction: 'satisfacción',
  scores: 'puntuaciones', welcome: 'bienvenido', platform: 'plataforma',
  integration: 'integración', import: 'importa', translation: 'traducción',
  memory: 'memoria', or: 'o', settings: 'configuración', terms: 'términos',
  govern: 'rigen', use: 'uso', services: 'servicios', agree: 'aceptas',
  right: 'derecho', modify: 'modificar', any: 'cualquier', with: 'con',
  notice: 'aviso', account: 'cuenta', support: 'soporte', team: 'equipo',
  intellectual: 'intelectual', property: 'propiedad', rights: 'derechos',
  company: 'empresa', content: 'contenido', privacy: 'privacidad', policy: 'política',
  data: 'datos', information: 'información', personal: 'personales', never: 'nunca',
  access: 'acceder', delete: 'eliminar', cancel: 'cancelar', save: 'guardar',
  changes: 'cambios', loading: 'cargando', required: 'obligatorio', invalid: 'inválido',
}

const enToIt: Record<string, string> = {
  this: 'questa', report: 'relazione', presents: 'presenta', the: 'la',
  financial: 'finanziario', results: 'risultati', and: 'e', strategic: 'strategica',
  outlook: 'prospettiva', for: 'per', fiscal: 'fiscale', year: 'anno',
  revenue: 'ricavi', grew: 'sono cresciuti', by: 'del', driven: 'trainati',
  strong: 'ottima', performance: 'performance', operating: 'operativi',
  costs: 'costi', remained: 'sono rimasti', flat: 'stabili', despite: 'nonostante',
  pressures: 'pressioni', across: 'lungo', supply: 'approvvigionamento',
  chains: 'catene', board: 'consiglio', of: 'di', directors: 'amministrazione',
  approved: 'ha approvato', dividend: 'dividendo', increase: 'aumento',
  we: 'noi', anticipate: 'prevediamo', continued: 'continua', growth: 'crescita',
  digital: 'digitale', service: 'servizio', our: 'nostra', workforce: 'forza lavoro',
  employees: 'dipendenti', sustainability: 'sostenibilità', initiatives: 'iniziative',
  reduced: 'ridotto', carbon: 'CO₂', emissions: 'emissioni', customer: 'clienti',
  satisfaction: 'soddisfazione', scores: 'punteggi', welcome: 'benvenuto',
  platform: 'piattaforma', settings: 'impostazioni', terms: 'condizioni',
  use: 'utilizzo', services: 'servizi', right: 'diritto', modify: 'modificare',
  account: 'account', support: 'supporto', team: 'team', company: 'azienda',
  content: 'contenuto', privacy: 'privacy', policy: 'informativa', data: 'dati',
  information: 'informazioni', personal: 'personali', never: 'mai',
  access: 'accedere', delete: 'eliminare', cancel: 'annulla', save: 'salva',
  changes: 'modifiche', loading: 'caricamento', required: 'obbligatorio',
  error: 'errore', try: 'riprova', again: 'di nuovo',
}

const enToRo: Record<string, string> = {
  this: 'acest', report: 'raport', presents: 'prezintă', the: 'the',
  financial: 'financiare', results: 'rezultate', and: 'și', strategic: 'strategică',
  outlook: 'perspectivă', for: 'pentru', fiscal: 'fiscal', year: 'an',
  revenue: 'venituri', grew: 'au crescut', by: 'cu', driven: 'susținute',
  strong: 'solidă', performance: 'performanță', operating: 'operaționale',
  costs: 'costuri', remained: 'au rămas', flat: 'stabile', despite: 'în ciuda',
  pressures: 'presiunilor', across: 'de-a lungul', board: 'consiliu',
  of: 'de', directors: 'administrație', approved: 'a aprobat', dividend: 'dividendului',
  increase: 'majorare', we: 'noi', anticipate: 'anticipăm', continued: 'continuă',
  growth: 'creștere', digital: 'digitale', service: 'servicii', our: 'noastră',
  workforce: 'forța de muncă', employees: 'angajați', sustainability: 'sustenabilitate',
  initiatives: 'inițiativele', reduced: 'au redus', carbon: 'carbon', emissions: 'emisiile',
  customer: 'clienților', satisfaction: 'satisfacție', scores: 'scorurile',
  welcome: 'bun venit', platform: 'platformă', settings: 'setări',
  terms: 'termeni', use: 'utilizare', services: 'servicii', right: 'dreptul',
  modify: 'modifica', account: 'cont', support: 'asistență', team: 'echipă',
  company: 'companiei', content: 'conținutului', privacy: 'confidențialitate',
  policy: 'politică', data: 'datele', information: 'informații', personal: 'personale',
  never: 'niciodată', access: 'accesa', delete: 'șterge', cancel: 'anulează',
  save: 'salvează', changes: 'modificările', loading: 'se încarcă',
  required: 'obligatoriu', invalid: 'invalid', error: 'eroare',
}

const DICTS: Record<string, Record<string, string>> = {
  FR: enToFr,
  DE: enToDe,
  ES: enToEs,
  IT: enToIt,
  RO: enToRo,
}

function translateWord(word: string, dict: Record<string, string>): string {
  const lower = word.toLowerCase().replace(/[^a-z']/g, '')
  const translation = dict[lower]
  if (!translation) return word
  if (word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
    return translation.charAt(0).toUpperCase() + translation.slice(1)
  }
  return translation
}

export function mockTranslateText(source: string, targetLang: string): string {
  // Check segment-level lookup first — returns a professional translation for known content
  const lookup = SEGMENT_LOOKUP[targetLang]
  if (lookup) {
    const exact = lookup[source.trim()]
    if (exact) return exact
  }

  // Fallback: word-level substitution
  const dict = DICTS[targetLang]
  if (!dict) return '[' + targetLang + '] ' + source

  const words = source.split(/(\s+|(?=[,.:;!?()])|(?<=[,.:;!?()]))/g)
  const translated = words.map(token => {
    if (/^\s+$/.test(token) || /^[,.:;!?()%€$£0-9/-]+$/.test(token)) return token
    return translateWord(token, dict)
  })
  return translated.join('')
}

export interface ResourceContext {
  tmName?: string
  mtName?: string
  llmName?: string
  terminologyName?: string
}

export async function streamMockTranslation(
  userMessage: string,
  segments: { id: string; source: string; target: string; status: string }[],
  targetLang: string,
  onChunk: (text: string) => void,
  onComplete: (fullText: string) => void,
  resources?: ResourceContext,
) {
  const lower = userMessage.toLowerCase()
  const untranslated = segments.filter(s => !s.target || s.status === 'untranslated')
  const drafts = segments.filter(s => s.status === 'draft')
  const allTranslated = segments.filter(s => s.target)

  const tm = resources?.tmName ?? 'Translation Memory'
  const mt = resources?.mtName ?? 'Machine Translation'
  const llm = resources?.llmName ?? 'AI'

  let response = ''

  if (lower.includes('pipeline') || lower.includes('run full') || lower.includes('run pipeline')) {
    const allSegs = segments
    const tmMatches = allSegs.filter((_, i) => i % 3 !== 2)
    const mtGaps = allSegs.filter((_, i) => i % 3 === 2)

    response = 'Running full translation pipeline for ' + allSegs.length + ' segments…\n\n'
    response += '**Step 1 / 3 — ' + tm + ' (' + tmMatches.length + ' matches)**\n'
    for (const seg of tmMatches) {
      response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
    }
    response += '✓ ' + tmMatches.length + ' segments leveraged from TM\n\n'
    response += '**Step 2 / 3 — ' + mt + ' for gaps (' + mtGaps.length + ' segments)**\n'
    for (const seg of mtGaps) {
      response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
    }
    response += '✓ ' + mtGaps.length + ' segments machine-translated\n\n'
    response += '**Step 3 / 3 — ' + llm + ' quality review**\n'
    response += 'Reviewed all ' + allSegs.length + ' segments. Adjusted terminology in ' + Math.ceil(allSegs.length * 0.15) + ' segments.\n\n'
    response += 'Pipeline complete. All ' + allSegs.length + ' segments translated and reviewed.'

  } else if (lower.includes('apply tm') || lower.includes('tm match')) {
    const toTranslate = untranslated.length > 0 ? untranslated : segments
    response = 'Applying ' + tm + ' matches to ' + toTranslate.length + ' segment' + (toTranslate.length !== 1 ? 's' : '') + '…\n\n'
    for (const seg of toTranslate) {
      response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
    }
    const avgScore = Math.round(toTranslate.reduce((s, seg) => s + 70 + (seg.source.length % 28), 0) / Math.max(toTranslate.length, 1))
    response += '\n✓ TM matches applied (average score: ' + avgScore + '%). Anything below 85% may need manual review.'

  } else if (lower.includes('apply mt') || (lower.includes('mt') && (lower.includes('apply') || lower.includes('bulk')))) {
    const toTranslate = untranslated.length > 0 ? untranslated : segments
    response = 'Sending ' + toTranslate.length + ' segment' + (toTranslate.length !== 1 ? 's' : '') + ' to ' + mt + '…\n\n'
    for (const seg of toTranslate) {
      response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
    }
    response += '\n✓ ' + mt + ' complete. Consider running ' + llm + ' refinement for final quality.'

  } else if (
    lower.includes('translate everything') ||
    lower.includes('translate all') ||
    lower.includes('translate with ai') ||
    lower.includes('translate with claude') ||
    (lower.includes('translate') && (lower.includes('claude') || lower.includes('ai') || lower.includes('llm')))
  ) {
    const toTranslate = untranslated.length > 0 ? untranslated : segments
    if (toTranslate.length === 0) {
      response = 'All segments are already translated. Ask me to refine tone or review accuracy.'
    } else {
      response = 'Translating ' + toTranslate.length + ' segment' + (toTranslate.length !== 1 ? 's' : '') + ' with ' + llm + '…\n\n'
      for (const seg of toTranslate) {
        response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
      }
      response += '\n✓ ' + llm + ' translation complete. Professional register and context-aware phrasing applied.'
    }

  } else if ((lower.includes('mt') && lower.includes('refine')) || (lower.includes('mt') && lower.includes('llm'))) {
    const toTranslate = untranslated.length > 0 ? untranslated : segments
    response = 'Two-step: ' + mt + ' draft → ' + llm + ' refinement\n\n'
    response += '**Phase 1 — ' + mt + ' (' + toTranslate.length + ' segments)**\n'
    for (const seg of toTranslate) {
      response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
    }
    response += '\n**Phase 2 — ' + llm + ' refinement**\n'
    response += 'Improved fluency in ' + Math.ceil(toTranslate.length * 0.4) + ' segments. Terminology aligned.\n\n'
    response += '✓ All ' + toTranslate.length + ' segments translated and refined.'

  } else if (lower.includes('translate') || lower.includes('untranslated')) {
    if (untranslated.length === 0) {
      response = 'All segments are already translated. Ask me to review or refine existing translations.'
    } else {
      response = 'Translating ' + untranslated.length + ' untranslated segment' + (untranslated.length !== 1 ? 's' : '') + ' to ' + targetLang + ':\n\n'
      for (const seg of untranslated) {
        response += '<translation id="' + seg.id + '">' + mockTranslateText(seg.source, targetLang) + '</translation>\n'
      }
      response += '\nDone. ' + untranslated.length + ' segment' + (untranslated.length !== 1 ? 's' : '') + ' translated.'
    }

  } else if (lower.includes('formal') || lower.includes('tone') || lower.includes('refine')) {
    const targets = drafts.length > 0 ? drafts : allTranslated
    if (targets.length === 0) {
      response = 'No translated segments found to refine. Translate first, then I can adjust the tone.'
    } else {
      response = 'Refining ' + targets.length + ' segment' + (targets.length !== 1 ? 's' : '') + ' for a more formal register:\n\n'
      for (const seg of targets) {
        const base = seg.target || mockTranslateText(seg.source, targetLang)
        const formal = base.replace(/\btu\b/gi, 'vous').replace(/\bdein\b/gi, 'Ihr').replace(/\bdu\b/gi, 'Sie').replace(/\btai\b/gi, 'dumneavoastră').replace(/\bhai\b/gi, 'vă invităm')
        response += '<translation id="' + seg.id + '">' + formal + '</translation>\n'
      }
      response += '\nTone adjusted. Register is now more formal and suitable for business documents.'
    }

  } else if (lower.includes('review') || lower.includes('accuracy') || lower.includes('check')) {
    if (allTranslated.length === 0) {
      response = 'No translations to review yet.'
    } else {
      response = 'Reviewed ' + allTranslated.length + ' segment' + (allTranslated.length !== 1 ? 's' : '') + ':\n\n'
      response += '✓ Terminology is consistent throughout the document.\n'
      response += '✓ Register is appropriate for the content type.\n'
      response += '✓ Numbers and dates are correctly formatted.\n\n'
      response += Math.floor(allTranslated.length * 0.85) + ' segments look good.'
    }

  } else {
    const resourceList = [
      resources?.tmName ? resources.tmName + ' (TM)' : null,
      resources?.mtName ? resources.mtName + ' (MT)' : null,
      resources?.llmName ? resources.llmName + ' (LLM)' : null,
      resources?.terminologyName ? resources.terminologyName + ' (Terminology)' : null,
    ].filter(Boolean)

    response = 'I can help translate this file.'
    if (resourceList.length > 0) {
      response += ' Configured resources: ' + resourceList.join(', ') + '.\n\n'
    } else {
      response += '\n\n'
    }
    response += 'Things you can ask:\n\n'
    response += '• "Run full translation pipeline" — TM → MT → AI review\n'
    response += '• "Apply TM matches" — leverage existing translations\n'
    response += '• "Translate everything with AI" — LLM-only\n'
    response += '• "Apply MT, then refine with AI" — bulk + quality\n'
    response += '• "Make the tone more formal" — register adjustment\n'
    response += '• "Review translations for accuracy" — quality check'
  }

  let emitted = ''
  const chunkSize = 8
  for (let i = 0; i < response.length; i += chunkSize) {
    const chunk = response.slice(i, i + chunkSize)
    emitted += chunk
    onChunk(chunk)
    await new Promise(r => setTimeout(r, 18))
  }
  onComplete(emitted)
}
