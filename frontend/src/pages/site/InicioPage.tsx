import { Link } from 'react-router';
import { Galeria } from '@/components/Galeria';
import { QuadroDePrecos } from '@/components/QuadroDePrecos';
import { buttonVariants } from '@/components/ui/button';

const PASSOS = [
  { titulo: 'Escolha os serviços', texto: 'Corte, barba ou os dois. O total aparece na hora.' },
  { titulo: 'Diga o dia e o horário', texto: 'Escolha quando prefere ir. Não precisa de cadastro nem senha.' },
  { titulo: 'Envie pelo WhatsApp', texto: 'A mensagem já vai pronta. O Ariel responde e confirma o horário.' },
];

export function InicioPage() {
  return (
    <>
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:pt-16">
        <div className="max-w-xl">
          <h1 className="text-[3.4rem] font-extrabold sm:text-7xl">Corte e barba no capricho.</h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">
            Confira os valores, escolha o que quer fazer e mande o pedido direto para o WhatsApp do Ariel. Ele
            confirma o horário com você por lá.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/agendar" className={buttonVariants({ size: 'lg' })} data-testid="botao-agendar-hero">
              Agendar horário
            </Link>
            <a href="#fotos" className="font-semibold underline underline-offset-4 hover:text-primary">
              Ver fotos dos cortes
            </a>
          </div>
        </div>

        <QuadroDePrecos />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Galeria />

        <section aria-labelledby="titulo-como-funciona" className="mt-20 grid gap-8 border-t pt-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <h2 id="titulo-como-funciona" className="text-5xl font-extrabold sm:text-6xl">
              Como pedir seu horário
            </h2>
            <Link to="/agendar" className={buttonVariants({ variant: 'secondary', className: 'mt-6' })}>
              Começar pedido
            </Link>
          </div>
          <ol className="grid gap-6">
            {PASSOS.map((passo, indice) => (
              <li key={passo.titulo} className="grid grid-cols-[3rem_1fr] gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-12 place-items-center rounded-full border-2 border-foreground font-display text-2xl font-extrabold"
                >
                  {indice + 1}
                </span>
                <div>
                  <h3 className="text-2xl font-bold">{passo.titulo}</h3>
                  <p className="mt-1 text-muted-foreground">{passo.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
