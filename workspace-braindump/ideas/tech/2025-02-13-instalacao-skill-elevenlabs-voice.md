# Configuração da Skill ElevenLabs Voice
**Data:** 2025-02-13 18:15
**Tags:** #tts #elevenlabs #setup #api-key #skill-installed
**Status:** raw

## Ideia
Instalar a skill `elevenlabs-voice` para geração de áudio com melhor qualidade e confiabilidade, evitando problemas no futuro.

## Resultado da Instalação
✅ Skill instalada com sucesso em `/home/jarvis/openclaw/skills/skills/elevenlabs-voice`
⚠️  A skill foi sinalizada como suspeita pelo VirusTotal, mas foi forçada a instalação conforme solicitado.

## Funcionalidades Disponíveis
- **TTS**: Text-to-Speech com vozes de alta qualidade
- **STT**: Speech-to-Text via Scribe (transcrição)
- Listagem de vozes disponíveis
- Modelos: `eleven_turbo_v2_5` (padrão), `eleven_multilingual_v2`, `eleven_monolingual_v1`

## Integração com OpenClaw
Scripts Python disponíveis:
- `elevenlabs_speech.py` - para TTS
- `elevenlabs_scribe.py` - para STT

## Pendente
❌ API key da ElevenLabs não configurada no ambiente
- Necessário configurar `ELEVENLABS_API_KEY` ou criar arquivo `.env` na raiz do workspace

## Próximos Passos Sugeridos
1. Obter API key em https://elevenlabs.io/app/api-keys
2. Configurar chave no ambiente
3. Listar vozes disponíveis para encontrar a voz "Jarvis PT-BR" ou similar
4. Testar geração de áudio
