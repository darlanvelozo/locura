# Aplicação Flask - Vaquinha Online ✅

Esta é uma aplicação Flask para gerenciar uma página de vaquinha online (crowdfunding) para ajudar a Isabela em seu tratamento contra o câncer.

## ✅ Status do Projeto
- **Estrutura Flask**: Configurada ✅
- **Arquivos CSS**: Movidos para static/css/ ✅  
- **Arquivos JS**: Movidos para static/js/ ✅
- **Imagens**: Movidas para static/images/ ✅
- **Template**: Adaptado com url_for() ✅
- **Checkout**: Sistema completo implementado ✅
- **Gateway de Pagamento**: Integração preparada ✅

## 🚀 Novas Funcionalidades

### 💳 Sistema de Checkout Completo
- **Página de checkout personalizada** em `/checkout`
- **Validação de valores mínimos** (R$ 20,00)
- **Opções de caridade adicionais** (transporte, refeições, cesta básica)
- **Formatação automática de moeda** brasileira
- **Integração com gateway de pagamento** via API
- **Proteção CSRF** implementada
- **Design responsivo** e moderno

### 🔗 Rotas Disponíveis
- `/` - Página principal da vaquinha
- `/checkout` - Sistema de checkout personalizado
- `/process_payment` - Processamento de pagamentos (POST)
- `/payment_status/<id>` - Status do pagamento
- `/stats` - API de estatísticas
- `/api/comentarios` - API de comentários

## Estrutura do Projeto

```
clone/
├── app.py                 # ✅ Aplicação principal Flask
├── requirements.txt       # ✅ Dependências Python
├── templates/
│   ├── index.html        # ✅ Template da página principal
│   └── checkout.html     # ✅ Template do checkout
└── static/
    ├── css/
    │   ├── *.css         # ✅ CSS da página principal
    │   └── checkout.css  # ✅ CSS do checkout
    ├── js/
    │   ├── *.js          # ✅ JS da página principal
    │   └── checkout.js   # ✅ JS do checkout
    └── images/           # ✅ Imagens da aplicação
```

## 🛠️ Instalação

1. Ative seu ambiente virtual:
```bash
source myenv/bin/activate
```

2. Instale as dependências:
```bash
pip install -r requirements.txt
```

## 🚀 Executando a Aplicação

```bash
python3 app.py
```

**Acesse:**
- **Página principal**: http://localhost:5000
- **Checkout**: http://localhost:5000/checkout

## 💳 Sistema de Pagamento

### Funcionalidades do Checkout:
- ✅ **Valor mínimo**: R$ 20,00
- ✅ **Formatação automática**: R$ 0,00
- ✅ **Opções de caridade**: Clique para adicionar
- ✅ **Cálculo automático**: Total = Base + Caridades
- ✅ **Validação em tempo real**: Botão habilitado/desabilitado
- ✅ **Notificações toast**: Sucesso/erro
- ✅ **Integração API**: Pronta para gateway

### Exemplo de Uso:
1. Acesse `/checkout?amount=50` para valor pré-definido
2. Digite valor adicional ou use apenas o pré-definido
3. Selecione opções de caridade (opcional)
4. Clique em "Contribuir"
5. Sistema processa via API do gateway

## 🔧 Configuração do Gateway

Para integrar com seu gateway de pagamento:

1. **Configure a API Key** em `app.py`:
```python
app.config['GATEWAY_API_KEY'] = 'sua_api_key_aqui'
```

2. **Implemente a chamada da API** em `process_payment()`:
```python
response = requests.post('https://api.gateway.com/payments', 
                        json=payment_data, 
                        headers={'Authorization': 'Bearer ' + app.config['GATEWAY_API_KEY']})
```

3. **Configure webhooks** para notificações de pagamento

## 📱 Design Responsivo

O checkout é totalmente responsivo:
- **Desktop**: Layout otimizado
- **Mobile**: Adaptação automática
- **Tablet**: Interface intermediária

## 🔒 Segurança

- ✅ **CSRF Protection**: Implementada
- ✅ **Validação de entrada**: Valores mínimos
- ✅ **Sanitização**: Dados do formulário
- ✅ **HTTPS Ready**: Configurado para produção

## 🎨 Personalização

### Cores do Checkout:
- **Primária**: #04e664 (verde)
- **Secundária**: #00d4aa (verde claro)
- **Fundo**: Gradiente roxo/azul

### Modificar cores em `static/css/checkout.css`:
```css
.payment-option.pix {
    background: linear-gradient(135deg, #SUA_COR, #SUA_COR_CLARA);
}
```

## 🚀 Deploy em Produção

Para deploy em produção:
1. Configure `SECRET_KEY` segura
2. Use servidor WSGI (Gunicorn)
3. Configure SSL/HTTPS
4. Implemente logs adequados
5. Configure gateway de pagamento real

## 📞 Suporte

Para dúvidas ou problemas:
- Verifique os logs do Flask
- Teste as rotas individualmente
- Confirme se todos os arquivos estão na pasta `static/`
