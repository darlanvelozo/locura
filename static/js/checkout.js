// Configurações globais
const MIN_DONATION = 20.00;
const CURRENCY = 'R$';

// Elementos do DOM
const amountInput = document.getElementById('donation-amount');
const errorMessage = document.getElementById('error-message');
const submitButton = document.getElementById('submit-button');
const contributionValue = document.getElementById('contribution-value');
const totalValue = document.getElementById('total-value');
const charityItems = document.querySelectorAll('.charity-item');
const checkoutForm = document.getElementById('checkout-form');

// Estado da aplicação
let selectedCharities = [];
let baseAmount = 0;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM carregado, verificando QRCode...');
    
    // Verificar se a biblioteca QRCode está carregada
    if (typeof QRCode !== 'undefined') {
        console.log('Biblioteca QRCode disponível');
        testQRCode(); // Testar se está funcionando
    } else {
        console.error('Biblioteca QRCode não está disponível');
    }
    
    initializeCheckout();
    setupEventListeners();
});

// Inicializar checkout
function initializeCheckout() {
    formatCurrencyInput(amountInput);
    updateSummary();
    validateForm();
}

// Configurar event listeners
function setupEventListeners() {
    // Input de valor
    amountInput.addEventListener('input', function(e) {
        formatCurrencyInput(this);
        updateBaseAmount();
        updateSummary();
        validateForm();
    });

    // Opções de caridade
    charityItems.forEach(item => {
        item.addEventListener('click', function() {
            toggleCharitySelection(this);
            updateSummary();
            validateForm();
        });
    });

    // Formulário
    checkoutForm.addEventListener('submit', handleFormSubmit);
}

// Formatar input de moeda
function formatCurrencyInput(input) {
    let value = input.value.replace(/\D/g, '');
    value = (parseFloat(value) / 100).toFixed(2);
    
    if (value === '0.00') {
        input.value = '0,00';
    } else {
        input.value = value.replace('.', ',');
    }
}

// Atualizar valor base
function updateBaseAmount() {
    const value = parseFloat(amountInput.value.replace(',', '.')) || 0;
    baseAmount = value;
}

// Obter valor formatado para envio (com ponto decimal)
function getFormattedAmount() {
    return amountInput.value.replace(',', '.');
}

// Alternar seleção de caridade
function toggleCharitySelection(item) {
    const value = parseFloat(item.dataset.value);
    const isSelected = item.classList.contains('selected');
    
    if (isSelected) {
        item.classList.remove('selected');
        selectedCharities = selectedCharities.filter(charity => charity.value !== value);
    } else {
        item.classList.add('selected');
        selectedCharities.push({
            name: item.querySelector('.charity-name').textContent,
            value: value
        });
    }
}

// Atualizar resumo
function updateSummary() {
    const charityTotal = selectedCharities.reduce((sum, charity) => sum + charity.value, 0);
    const total = baseAmount + charityTotal;
    
    contributionValue.textContent = formatCurrency(baseAmount);
    totalValue.textContent = formatCurrency(total);
}

// Validar formulário
function validateForm() {
    const total = baseAmount + selectedCharities.reduce((sum, charity) => sum + charity.value, 0);
    const isValid = total >= MIN_DONATION;
    
    if (isValid) {
        errorMessage.style.display = 'none';
        submitButton.disabled = false;
    } else {
        errorMessage.style.display = 'block';
        submitButton.disabled = true;
    }
    
    return isValid;
}

// Formatar moeda
function formatCurrency(value) {
    return `${CURRENCY} ${value.toFixed(2).replace('.', ',')}`;
}

// Manipular envio do formulário
async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        showToast('Valor mínimo não atingido', 'error');
        return;
    }
    
    // Desabilitar botão durante processamento
    submitButton.disabled = true;
    submitButton.textContent = 'Processando...';
    
    try {
        const formData = new FormData(checkoutForm);
        const total = baseAmount + selectedCharities.reduce((sum, charity) => sum + charity.value, 0);
        
        // Adicionar dados extras com valores formatados corretamente
        formData.set('amount', getFormattedAmount()); // Sobrescrever com valor formatado
        formData.append('total_amount', total);
        formData.append('charities', JSON.stringify(selectedCharities));
        
        const response = await fetch(checkoutForm.action, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
            showToast('Pagamento processado com sucesso!', 'success');
            
            // Debug: Log da resposta completa
            console.log('=== RESPOSTA DO SERVIDOR ===');
            console.log(result);
            console.log('============================');
            
            // Mostrar QR Code do PIX se disponível
            if (result.qr_code || result.qr_code_text) {
                showPixQRCode(result);
            } else if (result.payment_url) {
                // Redirecionar para página de pagamento se necessário
                setTimeout(() => {
                    window.location.href = result.payment_url;
                }, 2000);
            } else {
                // Se não há QR Code, mostrar informações de debug
                console.log('Dados do PIX não encontrados na resposta');
                showToast('Pagamento processado, mas dados do PIX não disponíveis', 'info');
            }
        } else {
            throw new Error(result.error || 'Erro ao processar pagamento');
        }
        
    } catch (error) {
        console.error('Erro:', error);
        showToast(error.message || 'Erro ao processar pagamento', 'error');
    } finally {
        // Reabilitar botão
        submitButton.disabled = false;
        submitButton.textContent = 'Contribuir';
    }
}

// Mostrar QR Code do PIX
function showPixQRCode(paymentData) {
    console.log('Exibindo dados do PIX:', paymentData);
    
    // Determinar se temos QR Code como imagem ou apenas texto
    const hasQRImage = paymentData.qr_code && paymentData.qr_code.startsWith('data:image');
    const hasQRText = paymentData.qr_code_text || paymentData.qr_code;
    
    console.log('hasQRImage:', hasQRImage);
    console.log('hasQRText:', hasQRText);
    console.log('paymentData.qr_code:', paymentData.qr_code);
    console.log('paymentData.qr_code_text:', paymentData.qr_code_text);
    
    // Criar modal para mostrar QR Code
    const modal = document.createElement('div');
    modal.className = 'pix-modal';
    
    let qrCodeHTML = '';
    if (hasQRImage) {
        qrCodeHTML = `<img src="${paymentData.qr_code}" alt="QR Code PIX" class="qr-code-image">`;
    } else if (hasQRText) {
        // Gerar QR Code a partir do texto PIX
        qrCodeHTML = `
            <div class="qr-code-container">
                <div id="qrcode"></div>
            </div>
        `;
    } else {
        // Fallback se não temos dados do PIX
        qrCodeHTML = `
            <div class="qr-code-placeholder">
                <div class="qr-placeholder-icon">❌</div>
                <p>Dados do PIX não disponíveis</p>
                <p style="font-size: 12px; color: #999;">Verifique o console para debug</p>
            </div>
        `;
    }
    
    modal.innerHTML = `
        <div class="pix-modal-content">
            <div class="pix-modal-header">
                <h3>Pagamento PIX</h3>
                <button class="close-modal" onclick="closePixModal()">&times;</button>
            </div>
            <div class="pix-modal-body">
                <div class="qr-code-container">
                    ${qrCodeHTML}
                </div>
                <div class="pix-instructions">
                    <p><strong>Como pagar:</strong></p>
                    <ol>
                        <li>Abra o app do seu banco</li>
                        <li>Escaneie o QR Code ou copie o código PIX</li>
                        <li>Confirme o pagamento</li>
                    </ol>
                </div>
                <div class="pix-code">
                    <p><strong>Código PIX (Copia e Cola):</strong></p>
                    <div class="pix-code-text">
                        <input type="text" value="${hasQRText || ''}" readonly id="pix-code-input">
                        <button onclick="copyPixCode()" class="copy-button">Copiar</button>
                    </div>
                </div>
                <div class="pix-info">
                    <p><strong>Informações do PIX:</strong></p>
                    <ul style="list-style: none; padding: 0; margin: 10px 0;">
                        <li>🆔 ID da Transação: ${paymentData.payment_id || 'N/A'}</li>
                        <li>⏰ Expira em: ${paymentData.expires_at || 'N/A'}</li>
                        <li>💰 Valor: R$ ${(parseFloat(paymentData.debug_consult?.amount || 0) / 100).toFixed(2).replace('.', ',')}</li>
                        <li>🏦 Status: ${paymentData.debug_consult?.status || 'N/A'}</li>
                        <li>📅 Criado em: ${new Date(paymentData.debug_consult?.createdAt).toLocaleString('pt-BR') || 'N/A'}</li>
                    </ul>
                </div>
                <div class="payment-status">
                    <p>Status: <span id="payment-status">Aguardando pagamento...</span></p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Gerar QR Code se temos texto PIX
    if (hasQRText && !hasQRImage) {
        console.log('Tentando gerar QR Code com texto:', hasQRText);
        
        // Verificar se QRCode está disponível
        if (typeof QRCode === 'undefined') {
            console.error('QRCode não está disponível para gerar QR Code');
            const qrcodeElement = document.getElementById('qrcode');
            if (qrcodeElement) {
                qrcodeElement.innerHTML = `
                    <div class="qr-code-placeholder">
                        <div class="qr-placeholder-icon">❌</div>
                        <p>Biblioteca QRCode não carregada</p>
                    </div>
                `;
            }
            return;
        }
        
        const qrcodeElement = document.getElementById('qrcode');
        if (qrcodeElement) {
            console.log('Elemento qrcode encontrado, gerando QR Code...');
            QRCode.toDataURL(hasQRText, {
                width: 200,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            }, function (error, url) {
                if (error) {
                    console.error('Erro ao gerar QR Code:', error);
                    qrcodeElement.innerHTML = `
                        <div class="qr-code-placeholder">
                            <div class="qr-placeholder-icon">❌</div>
                            <p>Erro ao gerar QR Code</p>
                            <p style="font-size: 12px; color: #999;">${error.message}</p>
                        </div>
                    `;
                } else {
                    console.log('QR Code gerado com sucesso:', url.substring(0, 50) + '...');
                    qrcodeElement.innerHTML = `
                        <div class="qr-code-wrapper">
                            <img src="${url}" alt="QR Code PIX" class="qr-code-image">
                            <button onclick="downloadQRCode('${url}', 'pix-qrcode.png')" class="download-qr-button">
                                📥 Baixar QR Code
                            </button>
                        </div>
                    `;
                }
            });
        } else {
            console.error('Elemento qrcode não encontrado no DOM');
        }
    } else {
        console.log('Não foi possível gerar QR Code:');
        console.log('- hasQRText:', hasQRText);
        console.log('- hasQRImage:', hasQRImage);
    }
    
    // Iniciar verificação de status
    if (paymentData.payment_id) {
        checkPaymentStatus(paymentData.payment_id);
    }
}

// Fechar modal do PIX
function closePixModal() {
    const modal = document.querySelector('.pix-modal');
    if (modal) {
        modal.remove();
    }
}

// Copiar código PIX
function copyPixCode() {
    const input = document.getElementById('pix-code-input');
    input.select();
    input.setSelectionRange(0, 99999);
    document.execCommand('copy');
    showToast('Código PIX copiado!', 'success');
}

// Verificar status do pagamento
async function checkPaymentStatus(paymentId) {
    try {
        const response = await fetch(`/payment_status/${paymentId}`);
        const result = await response.json();
        
        const statusElement = document.getElementById('payment-status');
        if (statusElement) {
            if (result.status === 'paid' || result.status === 'approved') {
                statusElement.textContent = 'Pagamento aprovado!';
                statusElement.style.color = '#04e664';
                showToast('Pagamento aprovado com sucesso!', 'success');
                setTimeout(() => {
                    closePixModal();
                    window.location.href = '/?payment=success';
                }, 3000);
            } else if (result.status === 'cancelled' || result.status === 'failed') {
                statusElement.textContent = 'Pagamento cancelado';
                statusElement.style.color = '#dc3545';
            } else {
                statusElement.textContent = 'Aguardando pagamento...';
                // Verificar novamente em 5 segundos
                setTimeout(() => checkPaymentStatus(paymentId), 5000);
            }
        }
    } catch (error) {
        console.error('Erro ao verificar status:', error);
    }
}

// Baixar QR Code
function downloadQRCode(dataUrl, filename) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('QR Code baixado com sucesso!', 'success');
}

// Teste da biblioteca QRCode
function testQRCode() {
    if (typeof QRCode !== 'undefined') {
        console.log('Testando geração de QR Code...');
        console.log('QRCode disponível:', typeof QRCode);
        console.log('QRCode.toDataURL disponível:', typeof QRCode.toDataURL);
        
        QRCode.toDataURL('Teste PIX', {
            width: 100,
            margin: 1
        }, function (error, url) {
            if (error) {
                console.error('Erro no teste QRCode:', error);
            } else {
                console.log('Teste QRCode bem-sucedido:', url.substring(0, 30) + '...');
            }
        });
    } else {
        console.error('QRCode não está disponível para teste');
    }
}

// Mostrar toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    const toastContainer = document.querySelector('.Toastify');
    toastContainer.appendChild(toast);
    
    // Animar entrada
    setTimeout(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(0)';
    }, 100);
    
    // Remover após 5 segundos
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 5000);
}

// Máscara para input de valor
function applyCurrencyMask(input) {
    let value = input.value.replace(/\D/g, '');
    value = (parseFloat(value) / 100).toFixed(2);
    
    if (value === '0.00') {
        input.value = '';
    } else {
        input.value = value.replace('.', ',');
    }
}

// Focar no input de valor ao carregar
window.addEventListener('load', function() {
    amountInput.focus();
});

// Prevenir envio com Enter no input
amountInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        e.preventDefault();
        submitButton.click();
    }
});

// Adicionar efeitos visuais
charityItems.forEach(item => {
    item.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-2px)';
    });
    
    item.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// Animar botão de submit
submitButton.addEventListener('mouseenter', function() {
    if (!this.disabled) {
        this.style.transform = 'translateY(-2px)';
    }
});

submitButton.addEventListener('mouseleave', function() {
    this.style.transform = 'translateY(0)';
});
