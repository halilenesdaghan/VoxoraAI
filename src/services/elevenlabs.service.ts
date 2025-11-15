import { env } from '../config/env';
import { ElevenLabsLLMResponse, ConversationContext } from '../types';
import logger from '../utils/logger';

/**
 * ElevenLabs Service
 *
 * This service handles integration with ElevenLabs API for:
 * - Speech-to-Text (STT)
 * - LLM-based intent detection and response generation
 * - Text-to-Speech (TTS)
 *
 * NOTE: This is a mock implementation. Replace with actual ElevenLabs API calls
 * when ELEVENLABS_API_KEY is configured.
 */
export class ElevenLabsService {
  private apiKey: string | undefined;
  private apiUrl: string;

  constructor() {
    this.apiKey = env.elevenlabs.apiKey;
    this.apiUrl = env.elevenlabs.apiUrl;
  }

  /**
   * Process customer message through LLM
   * Detects intent and generates appropriate response
   */
  async processMessage(
    message: string,
    context: ConversationContext
  ): Promise<ElevenLabsLLMResponse> {
    logger.info('Processing message through LLM', {
      callId: context.callId,
      messageLength: message.length,
    });

    // TODO: Replace with actual ElevenLabs API call
    if (!this.apiKey) {
      logger.warn('ElevenLabs API key not configured, using mock response');
      return this.mockLLMResponse(message, context);
    }

    try {
      // TODO: Implement actual API call
      // const response = await fetch(`${this.apiUrl}/conversation`, {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${this.apiKey}`,
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     message,
      //     context: context.conversationHistory,
      //     collectedData: context.collectedData,
      //   }),
      // });

      return this.mockLLMResponse(message, context);
    } catch (error) {
      logger.error('Error calling ElevenLabs API:', error);
      throw error;
    }
  }

  /**
   * Mock LLM response for development/testing
   * Simulates intent detection based on keywords
   */
  private mockLLMResponse(
    message: string,
    context: ConversationContext
  ): ElevenLabsLLMResponse {
    const lowerMessage = message.toLowerCase();

    // Offensive language detection
    const offensiveWords = ['küfür', 'hakaret', '욕설']; // Add more as needed
    const isOffensive = offensiveWords.some((word) => lowerMessage.includes(word));

    if (isOffensive) {
      return {
        intent: 'HUMAN_HANDOVER',
        response:
          'Anlıyorum. Sizi bir müşteri temsilcimize aktarıyorum. Lütfen bekleyin.',
        shouldTransferToHuman: true,
        isOffensive: true,
      };
    }

    // Intent detection based on keywords
    if (
      lowerMessage.includes('randevu') ||
      lowerMessage.includes('saat') ||
      lowerMessage.includes('tarih')
    ) {
      return {
        intent: 'APPOINTMENT_CREATE',
        response:
          'Randevu oluşturmanıza yardımcı olabilirim. İsminizi ve telefon numaranızı alabilir miyim?',
        collectedData: this.extractAppointmentData(message),
      };
    }

    if (lowerMessage.includes('iptal')) {
      return {
        intent: 'APPOINTMENT_CANCEL',
        response:
          'Randevunuzu iptal etmek için telefon numaranızı veya plaka numaranızı söyleyebilir misiniz?',
      };
    }

    if (lowerMessage.includes('şikayet') || lowerMessage.includes('sorun')) {
      return {
        intent: 'COMPLAINT_CREATE',
        response: 'Şikayetinizi dinliyorum. Lütfen sorununuzu detaylı anlatabilir misiniz?',
        collectedData: this.extractComplaintData(message),
      };
    }

    if (
      lowerMessage.includes('fiyat') ||
      lowerMessage.includes('araç') ||
      lowerMessage.includes('model')
    ) {
      return {
        intent: 'NEW_CAR_PRICE_STOCK',
        response: 'Hangi araç modeli hakkında bilgi almak istersiniz?',
        collectedData: this.extractCarQuery(message),
      };
    }

    if (
      lowerMessage.includes('çalışma saati') ||
      lowerMessage.includes('açık') ||
      lowerMessage.includes('adres')
    ) {
      return {
        intent: 'INFO_GENERAL',
        response:
          'Servisimiz Pazartesi-Cuma 09:00-18:00, Cumartesi 09:00-14:00 saatleri arasında açıktır.',
      };
    }

    // Default response for unclear intent
    return {
      intent: 'UNKNOWN',
      response:
        'Üzgünüm, tam olarak anlayamadım. Randevu, bilgi, yeni araç fiyatları veya şikayet konularında size yardımcı olabilirim.',
    };
  }

  /**
   * Extract appointment data from message
   */
  private extractAppointmentData(message: string): any {
    // TODO: Implement proper NER (Named Entity Recognition)
    // This is a simplified mock
    const data: any = {};

    // Extract phone number (simple Turkish phone format)
    const phoneMatch = message.match(/0?5\d{9}/);
    if (phoneMatch) {
      data.customerPhone = phoneMatch[0];
    }

    // Extract plate (simple Turkish format: 34 ABC 1234)
    const plateMatch = message.match(/\d{2}\s?[A-Z]{1,3}\s?\d{2,4}/i);
    if (plateMatch) {
      data.licensePlate = plateMatch[0].replace(/\s/g, '');
    }

    return Object.keys(data).length > 0 ? data : undefined;
  }

  /**
   * Extract complaint data from message
   */
  private extractComplaintData(message: string): any {
    return {
      complaintDescription: message,
    };
  }

  /**
   * Extract car query from message
   */
  private extractCarQuery(message: string): any {
    const data: any = {};

    // Detect car brands
    const brands = ['opel', 'citroën', 'peugeot', 'fiat'];
    const foundBrand = brands.find((brand) => message.toLowerCase().includes(brand));

    if (foundBrand) {
      data.carBrand = foundBrand;
    }

    return Object.keys(data).length > 0 ? data : undefined;
  }

  /**
   * Convert text to speech (TTS)
   * Returns audio buffer or URL
   */
  async textToSpeech(text: string): Promise<Buffer | string> {
    logger.info('Converting text to speech', { textLength: text.length });

    // TODO: Implement actual ElevenLabs TTS API call
    if (!this.apiKey) {
      logger.warn('ElevenLabs API key not configured');
      return Buffer.from('mock-audio-data');
    }

    try {
      // TODO: Implement actual API call
      return Buffer.from('mock-audio-data');
    } catch (error) {
      logger.error('Error calling ElevenLabs TTS API:', error);
      throw error;
    }
  }

  /**
   * Convert speech to text (STT)
   * Processes audio buffer and returns transcribed text
   */
  async speechToText(audioBuffer: Buffer): Promise<string> {
    logger.info('Converting speech to text', { bufferSize: audioBuffer.length });

    // TODO: Implement actual ElevenLabs STT API call
    if (!this.apiKey) {
      logger.warn('ElevenLabs API key not configured');
      return 'Mock transcribed text';
    }

    try {
      // TODO: Implement actual API call
      return 'Mock transcribed text';
    } catch (error) {
      logger.error('Error calling ElevenLabs STT API:', error);
      throw error;
    }
  }
}
