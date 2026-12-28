# Milhas pelo Mundo — versão 0.1

Protótipo PWA mobile-first para organizar pesquisas de passagens award.

## O que funciona nesta versão
- Interface responsiva em português.
- Modalidades somente ida, ida e volta e multidestinos.
- Origem por aeroportos favoritos, seleção individual ou todos os aeroportos brasileiros.
- Destino mundial, país/região ou aeroporto.
- Flexibilidade de datas, passageiros, cabine e escalas.
- Seleção de Azul Fidelidade, Smiles, LATAM Pass e Azul pelo Mundo.
- Cadastro e remoção de aeroportos favoritos.
- Preferências guardadas localmente no navegador.
- Preparação e validação de pesquisas.

## Limitação deliberada
Esta versão **não consulta disponibilidade real**, não faz login nos programas e não emite passagens. Ela prepara e valida os parâmetros da busca. Nenhum resultado fictício é exibido como se fosse uma tarifa disponível.

## Testar localmente
É necessário servir os arquivos por HTTP para testar o PWA/service worker. Com Python instalado:

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`.

## Publicar gratuitamente
### Opção A — GitHub Pages
1. Crie uma conta no GitHub, se ainda não tiver.
2. Crie um repositório público chamado `milhas-pelo-mundo`.
3. Envie todos os arquivos desta pasta para a raiz do repositório.
4. Em Settings → Pages, escolha Deploy from a branch.
5. Selecione `main` e `/root`; salve.
6. Aguarde a URL publicada aparecer na mesma tela.

### Opção B — Cloudflare Pages
1. Crie uma conta Cloudflare.
2. Escolha Workers & Pages → Create → Pages → Connect to Git.
3. Selecione o repositório.
4. Como é um site estático, deixe o comando de build vazio e o diretório de saída como `/`.
5. Faça o deploy.

## Instalar no iPhone
1. Abra a URL publicada no Safari.
2. Toque em Compartilhar.
3. Escolha Adicionar à Tela de Início.
4. Confirme em Adicionar.

## Próximas etapas técnicas
1. Definir e validar fontes de disponibilidade autorizadas para cada programa.
2. Criar backend para proteger credenciais e normalizar respostas.
3. Implementar conectores independentes por programa/canal.
4. Registrar proveniência, horário de consulta e status de disponibilidade.
5. Implementar histórico e alertas após validar confiabilidade e limites de consulta.

## Segurança e privacidade
- Não solicite nem armazene senhas dos programas nesta versão.
- Dados de aeroportos favoritos ficam apenas no armazenamento local do navegador.
- Antes de comercializar, adicionar política de privacidade, termos de uso, controle de conta e infraestrutura de backend segura.
