#!/usr/bin/env python3
# Script para iniciar o servidor Flask

import subprocess
import sys
import os

# Ativar o ambiente virtual se necessário
venv_path = os.path.join(os.path.dirname(__file__), 'myenv', 'bin', 'activate')
if os.path.exists(venv_path):
    print("Ambiente virtual detectado. Use: source myenv/bin/activate")

print("="*50)
print("🚀 SERVIDOR FLASK - VAQUINHA ONLINE")
print("="*50)
print("📂 Estrutura do projeto adaptada com sucesso!")
print("📁 CSS, JS e Images movidos para /static/")
print("🔧 URLs do Flask configuradas no template")
print("="*50)
print("🌐 Para iniciar o servidor:")
print("   1. source myenv/bin/activate")
print("   2. python3 app.py")
print("="*50)
print("🔗 Acesse: http://localhost:5000")
print("="*50)

# Verificar se os arquivos essenciais existem
essential_files = [
    'app.py',
    'templates/index.html',
    'static/css/2tQoPjfnC0SW.css',
    'static/js/L9ZaW68CgGLJ.js'
]

print("\n📋 Verificação dos arquivos:")
for file in essential_files:
    if os.path.exists(file):
        print(f"✅ {file}")
    else:
        print(f"❌ {file} - NÃO ENCONTRADO")

print("\n🎯 Rotas disponíveis:")
print("   / - Página principal")
print("   /stats - API de estatísticas")
print("   /doar/<valor> - Redirecionamento para pagamento")
print("   /api/comentarios - API de comentários")
