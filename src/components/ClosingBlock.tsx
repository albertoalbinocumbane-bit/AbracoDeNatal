import { NewsletterForm } from './NewsletterForm';

// Aparece no fim de TODAS as abas: mensagem de agradecimento + subscrição
export function ClosingBlock() {
  return (
    <section className="closing">
      <div className="container">
        <p className="closing-thanks">Obrigado por fazer a diferença.</p>
        <p className="closing-text">
          Subscreva para receber novidades sobre as crianças e os orfanatos apoiados.
        </p>
        <NewsletterForm />
      </div>
    </section>
  );
}
