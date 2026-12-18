function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line px-4 py-6 text-center text-xs text-ink-muted sm:px-6">
      <div className="mx-auto flex max-w-3xl flex-col gap-2">
        <p>
          Las traducciones se envían a la API pública de{" "}
          <a
            href="https://mymemory.translated.net/"
            target="_blank"
            rel="noreferrer"
            className="rounded-sm text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
          >
            MyMemory
          </a>
          . El historial reciente se guarda solo en este navegador.
        </p>
        <p>
          Reto original de Dev Challenge · Implementación de{" "}
          <a
            href="https://github.com/14BryanEspinoza"
            target="_blank"
            rel="noreferrer"
            className="rounded-sm text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft"
          >
            Bryan Espinoza
          </a>{" "}
          © {year}
        </p>
      </div>
    </footer>
  );
}

export default Footer;
