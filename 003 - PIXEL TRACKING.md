# 🔍 PIXEL META - RASTREAMENTO SIMPLIFICADO

**Pixel ID:** 1588615482965119
**Status:** ✅ Ativo e Testado
**Data Setup:** 31 de agosto de 2026
**Modo:** PAGEVIEW ONLY

---

## 📊 EVENTO CONFIGURADO

### PAGE VIEW (ÚNICO EVENTO)
**Quando dispara:** Ao carregar a página
**Dados enviados:**
```
fbq('track', 'PageView');
```
**Propósito:** Rastrear todas as visualizações da landing page

---

## 🎯 FUNIL SIMPLIFICADO

```
PageView (100%)
    ↓
[Conversão offline/manual na Meta Ads]
```

---

## ✅ COMO TESTAR O PIXEL

### Método 1: Pixel Helper do Chrome
1. Instalar extensão "Meta Pixel Helper"
2. Abrir a landing page
3. Verificar se "PageView" dispara imediatamente ✅

### Método 2: Events Manager (Meta Ads)
1. Ir em Meta Ads Manager
2. Events Manager → Seu Pixel (1588615482965119)
3. Test Events
4. Abrir landing em nova aba
5. Verificar em tempo real se PageView chega ✅

### Método 3: Console do Navegador
Abrir F12 → Console → digitar:
```javascript
fbq('track', 'PageView');
```
Ver se não há erros

---

## 📈 MÉTRICAS A MONITORAR

| Métrica | O que significa | Como usar |
|---------|-----------------|-----------|
| Pixel Fires | Quantas vezes pixel dispara | Deve ser 100% das visitas |
| PageView Count | Total de visualizações | Base para relatório Meta |

---

## 🔔 ALERTAS IMPORTANTES

### ⚠️ Pixel não está disparando?
1. Verificar se HTTPS está ativo
2. Verificar console (F12) por erros
3. Verificar se pixel ID está correto: 1588615482965119
4. Esperar 24h para Meta processar

---

## 🚀 PRÓXIMOS PASSOS

1. **Hoje:** Testar pixel com Pixel Helper
2. **Amanhã:** Criar campanha Meta Ads
3. **72h:** Deixar pixel aprender
4. **Semana 1:** Análise de PageView total

---

## 📞 SUPORTE

**Dúvidas sobre pixel?**
- Abrir Meta Events Manager
- Testar eventos manualmente
- Contatar suporte Meta se erros persistirem

**Pixel ID para referência:** 1588615482965119
