export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>Tomar Ação</h4>
            <ul>
              <li><a href="#topo">Início</a></li>
              <li><a href="#cadastro">Cadastrar um orfanato</a></li>
              <li><a href="#faq">Perguntas frequentes</a></li>
            </ul>
          </div>
          <div>
            <h4>Áreas de Foco</h4>
            <ul>
              <li>Alimentação infantil</li>
              <li>Apoio a orfanatos</li>
              <li>Saúde, higiene e educação</li>
            </ul>
          </div>
          <div>
            <h4>Organização</h4>
            <ul>
              <li><a href="#sobre">Sobre nós</a></li>
              <li><a href="#transparencia">Transparência</a></li>
              <li><a href="/natal">Natal dos Pequenos Guerreiros</a></li>
              <li><a href="/admin">Área de gestão</a></li>
            </ul>
          </div>
          <div>
            <h4>Contacto</h4>
            <ul>
              <li>Trabalho Escolar</li>
              <li>Maputo, Moçambique</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 AbracoDeNatal.com — Projeto escolar educativo</span>
          <span>Desenvolvido com Next.js, TypeScript e Supabase SQL</span>
        </div>
      </div>
    </footer>
  );
}
