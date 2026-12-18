# ImovelCalc

Aplicação demonstrativa de ponta a ponta para estimar preços de imóveis: uma
interface em React, uma API em FastAPI e uma rede neural treinada com dados
históricos de Ames, Iowa.

> **Importante:** esta é uma demonstração educacional, não uma avaliação
> imobiliária. O modelo reflete um mercado e um período específicos; não use o
> resultado para compra, venda, financiamento ou decisões financeiras.

## Apresentação

![Captura da interface do ImovelCalc mostrando o formulário e uma estimativa de imóvel](docs/images/imovelcalc-preview.png)

## Conteúdo

- [Como iniciar (Windows)](#como-iniciar-windows)
- [Como executar o treinamento](#como-executar-o-treinamento)
- [Como a estimativa funciona](#como-a-estimativa-funciona)
- [API](#api)
- [Segurança e limitações](#segurança-e-limitações)
- [Estrutura do projeto](#estrutura-do-projeto)

## Como iniciar (Windows)

### Pré-requisitos

- Python 3.11
- Node.js 20.19+ ou 22.12+
- npm

O modelo e os scalers treinados já estão incluídos em
`ImovelCalc_back/models/ml_models`. Não é necessário baixar o dataset para
iniciar a aplicação.

### 1. Instale as dependências do backend

Abra o PowerShell na pasta do projeto:

```powershell
cd ImovelCalc_back
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Se o PowerShell bloquear a ativação do ambiente virtual, permita scripts apenas
na sessão atual com
`Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` e tente ativar
novamente.

### 2. Inicie a API

Com o ambiente virtual ativo, ainda na pasta `ImovelCalc_back`:

```powershell
python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Deixe essa janela aberta. A API fica disponível em
<http://127.0.0.1:8000>; a documentação interativa fica em
<http://127.0.0.1:8000/docs>.

### 3. Instale e inicie o frontend

Abra uma **segunda** janela do PowerShell, na raiz do projeto:

```powershell
cd ImovelCalc_front
npm install
npm run dev
```

Abra o endereço mostrado pelo Vite, normalmente
<http://localhost:5173>. O frontend usa `http://127.0.0.1:8000` como endereço
padrão da API. Para usar outro endereço, defina `VITE_API_URL` antes de iniciar
o Vite:

```powershell
$env:VITE_API_URL = "http://127.0.0.1:8000"
npm run dev
```

### 4. Confira a aplicação

1. Confirme que a API está ativa abrindo <http://127.0.0.1:8000>.
2. Abra o frontend e preencha as características do imóvel.
3. Clique em **Calcular estimativa**. A resposta é um valor numérico em dólares
   americanos.

### Se o frontend não conseguir acessar a API

- Confira a janela do backend. A mensagem `Application startup complete` indica
  que a API iniciou; erros de TensorFlow ou NumPy impedem a conexão.
- Com o ambiente virtual do backend ativado e a API parada, atualize as
  dependências a partir da pasta `ImovelCalc_back`:

  ```powershell
  pip install -r requirements.txt
  ```

- Inicie a API novamente e confirme que
  <http://127.0.0.1:8000/> retorna uma mensagem JSON. Se o frontend estiver em
  outra origem, configure `CORS_ALLOWED_ORIGINS` no processo da API com a
  origem completa do frontend (por exemplo, `http://localhost:5173`).
- O frontend usa `http://127.0.0.1:8000` por padrão. Se a API estiver em outro
  endereço, configure `VITE_API_URL` antes de iniciar o Vite.

## Como executar o treinamento

O notebook usa o dataset **House Prices: Advanced Regression Techniques**,
disponibilizado no Kaggle. É necessário aceitar os termos do dataset no Kaggle
antes de baixar o arquivo. O CSV não é distribuído neste repositório.

1. Baixe `train.csv` no Kaggle após aceitar os termos do dataset.
2. No PowerShell, a partir da raiz do projeto, crie a pasta de dados e copie o
   CSV para ela:

   ```powershell
   cd ImovelCalc_Train
   New-Item -ItemType Directory -Force data
   # Copie train.csv para .\data\train.csv antes de executar o notebook.
   ```

3. Ainda em `ImovelCalc_Train`, instale as dependências e abra o notebook:

   ```powershell
   py -3.11 -m venv .venv
   .\.venv\Scripts\Activate.ps1
   python -m pip install --upgrade pip
   pip install -r requirements.txt
   jupyter notebook main.ipynb
   ```

4. Execute as células do notebook em ordem. Ao final, o modelo e os scalers são
   salvos em `ImovelCalc_back/models/ml_models`. Reinicie a API para carregar
   os novos artefatos.

Os artefatos que já estão no repositório não foram retreinados durante esta
revisão. Até executar o notebook com o dataset, a API continuará usando esses
pesos existentes.

O treinamento separa os dados em treino, validação e teste; ajusta os scalers
somente com os dados de treino; usa a validação para early stopping; e reporta
RMSE, MAE e R² no conjunto de teste. Os resultados podem variar conforme as
versões das dependências e o dataset utilizado.

## Como a estimativa funciona

O notebook treina uma rede neural de regressão com Keras/TensorFlow. São usadas
cinco variáveis do dataset:

| Campo enviado à API | Significado | Unidade / valores |
| --- | --- | --- |
| `LotArea` | Área total do terreno | Pés quadrados (ft²) |
| `OverallQual` | Qualidade geral de materiais e acabamento | 1 a 10 |
| `OverallCond` | Estado geral de conservação | 1 a 9 |
| `YearBuilt` | Ano de construção | 1800 até o próximo ano |
| `GrLivArea` | Área habitável acima do solo | Pés quadrados (ft²) |

O dataset representa imóveis de Ames, Iowa, em sua maioria vendidos entre 2006
e 2010. O alvo é o preço de venda em dólares americanos. O modelo não considera
localização detalhada, inflação nem condições atuais de outros mercados. As
áreas **não** são metros quadrados.

## API

`GET /` verifica se a API está respondendo.

`POST /calculateImovel` recebe os cinco campos da tabela acima e retorna o preço
estimado como um número JSON, por exemplo:

```json
253487.42
```

Valores fora dos limites definidos são rejeitados com HTTP 422. A documentação
OpenAPI está disponível em `/docs` enquanto o servidor estiver ativo.

## Segurança e limitações

- A API restringe origens CORS aos endereços locais do frontend por padrão.
  Configure `CORS_ALLOWED_ORIGINS` com uma lista separada por vírgulas de
  origens explícitas caso seja necessário usar outros endereços.
- CORS é uma política aplicada por navegadores, não autenticação nem proteção
  contra chamadas diretas à API. Este projeto não implementa autenticação,
  limitação de requisições ou proteção de produção; não exponha o servidor à
  internet sem adicionar essas proteções e HTTPS.
- Os arquivos `scaler_X.pkl` e `scaler_y.pkl` são carregados com Joblib. Como
  arquivos pickle podem executar código durante a desserialização, use apenas
  artefatos confiáveis; não substitua esses arquivos por downloads não
  verificados.
- O repositório não inclui o CSV do Kaggle. A pasta de dados local é ignorada
  pelo Git para evitar publicar o dataset acidentalmente.
- A estimativa é experimental e pode ser imprecisa fora do contexto e do
  período dos dados de treinamento.

## Estrutura do projeto

```text
ImovelCalc_back/    API FastAPI, validação e artefatos do modelo
ImovelCalc_front/   Interface React e Vite
ImovelCalc_Train/   Notebook e dependências para treinamento
```

---
