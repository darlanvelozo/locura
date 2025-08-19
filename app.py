from flask import Flask, render_template, jsonify, request, redirect, url_for
from flask_wtf.csrf import CSRFProtect
import os
import json
import requests
import base64
from datetime import datetime

app = Flask(__name__)

# Configurações básicas
app.config['SECRET_KEY'] = 'sua-chave-secreta-aqui'
app.config['WTF_CSRF_ENABLED'] = True

# Configurações do Gateway BlackCat
app.config['BLACKCAT_PUBLIC_KEY'] = 'pk_4baZDluSqh14tVb20hWn2UEeNaIjeteB2HgV3ZcdDUd0R0FK'
app.config['BLACKCAT_SECRET_KEY'] = 'sk_i3qjJC-_ULaNh3QnSZFoDKA39FXOMLegDoKJwqkgdNVs8lQ4'
app.config['BLACKCAT_API_URL'] = 'https://api.blackcatpagamentos.com/v1'

# Inicializar CSRF protection
csrf = CSRFProtect(app)

@app.route('/')
def index():
    """Página principal da vaquinha"""
    return render_template('index.html')

@app.route('/stats')
def get_stats():
    """API para retornar estatísticas da vaquinha (simuladas)"""
    stats = {
        'valor_arrecadado': 17503.00,
        'meta': 80000.00,
        'apoiadores': 289,
        'porcentagem': 21.8788,
        'coracoes': 278
    }
    return jsonify(stats)

@app.route('/checkout')
def checkout():
    """Página de checkout personalizada"""
    # Obter valor pré-definido da URL se fornecido
    amount = request.args.get('amount', '0')
    
    checkout_data = {
        'id': '28',
        'details': 'Doação para Isabela',
        'type': 'Produto digital',
        'offer': '20',
        'color': '#04e664',
        'checkout_type': 'donate',
        'api_key': 'sealpay_apikey_r94jo4jqqu',
        'campaign_id': '473401',
        'preset_amount': amount
    }
    return render_template('checkout.html', checkout_data=checkout_data)

@app.route('/doar/<valor>')
def doar(valor):
    """Redirect para o sistema de pagamento externo"""
    # Aqui você pode implementar lógica adicional se necessário
    checkout_urls = {
        '25': 'https://checkout.esperancadoe.com/checkout?product=b195dea6-ee81-11ef-8446-46da4690ad53',
        '40': 'https://checkout.esperancadoe.com/checkout?product=d685f7f2-ea63-11ef-be25-46da4690ad53',
        '50': 'https://checkout.esperancadoe.com/checkout?product=e5aae9a3-ea63-11ef-be25-46da4690ad53',
        '100': 'https://checkout.esperancadoe.com/checkout?product=ff97390b-ea63-11ef-be25-46da4690ad53',
        '150': 'https://checkout.esperancadoe.com/checkout?product=0c19abc4-ea64-11ef-be25-46da4690ad53',
        '200': 'https://checkout.esperancadoe.com/checkout?product=151b154b-ea64-11ef-be25-46da4690ad53',
        '250': 'https://checkout.esperancadoe.com/checkout?product=560a51b8-ee82-11ef-8446-46da4690ad53',
        '300': 'https://checkout.esperancadoe.com/checkout?product=20dc8531-ea64-11ef-be25-46da4690ad53',
        '500': 'https://checkout.esperancadoe.com/checkout?product=2b09d223-ea64-11ef-be25-46da4690ad53'
    }
    
    if valor in checkout_urls:
        return redirect(checkout_urls[valor])
    else:
        return jsonify({'error': 'Valor de doação inválido'}), 400

@app.route('/api/comentarios')
def get_comentarios():
    """API para retornar comentários (dados simulados)"""
    comentarios = [
        {
            'nome': 'Ana Clara',
            'avatar': 'W6zmSrNEZwLq.png',
            'texto': 'Eu ajudei com 150 reais, pois eu conheço essa família, dó no coração ver tanta dor que eles passam.',
            'tempo': '3 min'
        },
        {
            'nome': 'Pedro Henrique',
            'avatar': '220ng6919Yif.webp',
            'texto': 'Ajudei de coração mesmo, olha que situação complicada...',
            'tempo': '5 min'
        },
        {
            'nome': 'Cicera Rodrigues',
            'avatar': 'ECeqO0WJ2O13.webp',
            'texto': 'Cada doação importa. Isabela merece nosso apoio!',
            'tempo': '9 min'
        }
    ]
    return jsonify(comentarios)

@app.route('/process_payment', methods=['POST'])
def process_payment():
    """Processar pagamento via API do BlackCat Gateway"""
    try:
        # Obter dados do formulário
        amount_str = request.form.get('amount', '0').replace(',', '.')
        total_amount_str = request.form.get('total_amount', '0').replace(',', '.')
        
        try:
            amount = float(amount_str)
            total_amount = float(total_amount_str)
        except ValueError:
            return jsonify({'error': 'Valor inválido fornecido'}), 400
            
        payment_method = request.form.get('payment_method', 'pix')
        charities = json.loads(request.form.get('charities', '[]'))
        
        # Validar valor mínimo
        if total_amount < 20.00:
            return jsonify({'error': 'Valor mínimo de R$ 20,00 não atingido'}), 400
        
        # Converter valor para centavos (BlackCat espera em centavos)
        amount_cents = int(total_amount * 100)
        
        # Criar autenticação Basic
        auth_string = f"{app.config['BLACKCAT_PUBLIC_KEY']}:{app.config['BLACKCAT_SECRET_KEY']}"
        auth_b64 = base64.b64encode(auth_string.encode()).decode()
        
        # Dados para o gateway BlackCat
        payment_data = {
            "currency": "BRL",
            "paymentMethod": "pix",
            "amount": amount_cents,
            "items": [
                {
                    "title": "Doação para Isabela",
                    "unitPrice": amount_cents,
                    "quantity": 1,
                    "tangible": False
                }
            ],
            "customer": {
                "name": "Doador Anônimo",
                "email": "doador@vaquinha.com",
                "document": {
                    "number": "00000000000",
                    "type": "cpf"
                }
            },
            "metadata": json.dumps({
                "campaign_id": "473401",
                "charities": charities,
                "base_amount": str(amount),
                "donation_type": "vaquinha_isabela"
            })
        }
        
        # Headers para a requisição
        headers = {
            "accept": "application/json",
            "authorization": f"Basic {auth_b64}",
            "content-type": "application/json"
        }
        
        # Fazer requisição para o BlackCat
        response = requests.post(
            f"{app.config['BLACKCAT_API_URL']}/transactions",
            json=payment_data,
            headers=headers
        )
        
        if response.status_code == 200 or response.status_code == 201:
            payment_response = response.json()
            transaction_id = payment_response.get('id')
            
            # Debug: Print da resposta completa da criação
            print("=== RESPOSTA DA CRIAÇÃO DO BLACKCAT ===")
            print(json.dumps(payment_response, indent=2, ensure_ascii=False))
            print("=======================================")
            
            # Consultar a transação criada para obter dados completos
            if transaction_id:
                try:
                    # Criar autenticação Basic para consulta
                    auth_string = f"{app.config['BLACKCAT_PUBLIC_KEY']}:{app.config['BLACKCAT_SECRET_KEY']}"
                    auth_b64 = base64.b64encode(auth_string.encode()).decode()
                    
                    # Headers para a consulta
                    headers = {
                        "accept": "application/json",
                        "authorization": f"Basic {auth_b64}"
                    }
                    
                    # Consultar transação
                    consult_response = requests.get(
                        f"{app.config['BLACKCAT_API_URL']}/transactions/{transaction_id}",
                        headers=headers
                    )
                    
                    if consult_response.status_code == 200:
                        transaction_details = consult_response.json()
                        
                        # Debug: Print da resposta da consulta
                        print("=== CONSULTA DA TRANSAÇÃO BLACKCAT ===")
                        print(json.dumps(transaction_details, indent=2, ensure_ascii=False))
                        print("======================================")
                        
                        # Usar dados da consulta para PIX
                        pix_data = transaction_details.get('pix', {})
                        
                        # Extrair dados específicos do PIX
                        qr_code = pix_data.get('qrcode')  # Note: 'qrcode' (minúsculo) na resposta
                        expiration_date = pix_data.get('expirationDate')
                        end2end_id = pix_data.get('end2EndId')
                    else:
                        print(f"Erro ao consultar transação: {consult_response.status_code}")
                        pix_data = payment_response.get('pix', {})
                        
                except Exception as e:
                    print(f"Erro na consulta da transação: {str(e)}")
                    pix_data = payment_response.get('pix', {})
            else:
                pix_data = payment_response.get('pix', {})
            
            # Salvar dados da doação (implementar com banco de dados)
            donation_record = {
                'id': transaction_id,
                'amount': total_amount,
                'base_amount': amount,
                'charities': charities,
                'payment_method': payment_method,
                'status': payment_response.get('status', 'pending'),
                'created_at': datetime.now().isoformat(),
                'blackcat_transaction_id': transaction_id
            }
            
            # Debug: Print dos dados do PIX que serão enviados
            print("=== DADOS DO PIX PARA FRONTEND ===")
            print(f"qr_code: {qr_code if 'qr_code' in locals() else 'N/A'}")
            print(f"qr_code_text: {qr_code if 'qr_code' in locals() else 'N/A'}")
            print(f"expires_at: {expiration_date if 'expiration_date' in locals() else 'N/A'}")
            print("==================================")
            
            return jsonify({
                'success': True,
                'payment_id': transaction_id,
                'qr_code': qr_code if 'qr_code' in locals() else pix_data.get('qrCode'),
                'qr_code_text': qr_code if 'qr_code' in locals() else pix_data.get('qrCodeText'),
                'expires_at': expiration_date if 'expiration_date' in locals() else pix_data.get('expiresAt'),
                'end2end_id': end2end_id if 'end2end_id' in locals() else None,
                'message': 'Pagamento processado com sucesso!',
                'debug_response': payment_response,  # Resposta da criação
                'debug_consult': transaction_details if 'transaction_details' in locals() else None  # Resposta da consulta
            })
        else:
            error_data = response.json() if response.content else {'error': 'Erro desconhecido'}
            return jsonify({
                'error': f'Erro no gateway: {error_data}',
                'status_code': response.status_code
            }), 400
        
    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'Erro de conexão com o gateway: {str(e)}'}), 500
    except Exception as e:
        return jsonify({'error': f'Erro ao processar pagamento: {str(e)}'}), 500

@app.route('/payment_status/<payment_id>')
def payment_status(payment_id):
    """Verificar status do pagamento no BlackCat"""
    try:
        # Criar autenticação Basic
        auth_string = f"{app.config['BLACKCAT_PUBLIC_KEY']}:{app.config['BLACKCAT_SECRET_KEY']}"
        auth_b64 = base64.b64encode(auth_string.encode()).decode()
        
        # Headers para a requisição
        headers = {
            "accept": "application/json",
            "authorization": f"Basic {auth_b64}"
        }
        
        # Fazer requisição para o BlackCat
        response = requests.get(
            f"{app.config['BLACKCAT_API_URL']}/transactions/{payment_id}",
            headers=headers
        )
        
        if response.status_code == 200:
            transaction_data = response.json()
            return jsonify({
                'payment_id': payment_id,
                'status': transaction_data.get('status', 'unknown'),
                'amount': transaction_data.get('amount', 0) / 100,  # Converter de centavos para reais
                'created_at': transaction_data.get('createdAt'),
                'updated_at': transaction_data.get('updatedAt')
            })
        else:
            return jsonify({
                'error': f'Erro ao consultar transação: {response.status_code}',
                'payment_id': payment_id
            }), 400
            
    except requests.exceptions.RequestException as e:
        return jsonify({'error': f'Erro de conexão: {str(e)}'}), 500
    except Exception as e:
        return jsonify({'error': f'Erro ao verificar status: {str(e)}'}), 500

@app.errorhandler(404)
def page_not_found(e):
    return render_template('index.html'), 404

if __name__ == '__main__':
    import sys
    # Use python3 se python não estiver disponível
    print("Iniciando servidor Flask em http://localhost:5000")
    print("Checkout disponível em: http://localhost:5000/checkout")
    app.run(debug=True, host='0.0.0.0', port=5000)
