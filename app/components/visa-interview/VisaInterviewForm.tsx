'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Send, RefreshCcw, Volume2, Mic, Square } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTr } from '@/lib/i18n/useTr';

interface Message {
  type: 'user' | 'agent';
  content: string;
}

// Types pour la reconnaissance vocale
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal?: boolean;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

declare global {
  interface Window {
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  start(): void;
  stop(): void;
}

export function VisaInterviewForm() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(false);
  const [playingAudio, setPlayingAudio] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const tr = useTr();

  const questions = [
    "Pourquoi avez-vous choisi la France pour vos études ?",
    "Quel est votre projet d'études précis en France ?",
    "Comment allez-vous financer vos études en France ?",
    "Quel est votre niveau en français ? Avez-vous passé des tests de langue ?",
    "Quels sont vos projets professionnels après vos études en France ?",
  ];

  const startRecording = () => {
    try {
      if ('webkitSpeechRecognition' in window) {
        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = 'fr-FR';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const transcript = Array.from(event.results)
            .map(result => result[0].transcript)
            .join('');
          setUserInput(transcript);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setIsRecording(true);
      } else {
        alert(tr("La reconnaissance vocale n'est pas supportée par votre navigateur"));
      }
    } catch (error) {
      console.error('Erreur lors du démarrage de la reconnaissance vocale:', error);
      alert(tr("Une erreur s'est produite lors du démarrage de la reconnaissance vocale"));
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.stop();
      setIsRecording(false);
    }
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setPlayingAudio(null);
    }
  };

  const handleUserResponse = async () => {
    if (!userInput.trim() || loading) return;

    setLoading(true);
    try {
      const userMessage: Message = { type: 'user', content: userInput };
      const newMessages = [...messages, userMessage];
      setMessages(newMessages);

      const response = await fetch('/api/visa-interview', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userInput,
          question: questions[currentQuestion],
          questionIndex: currentQuestion,
          previousMessages: messages,
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const agentMessage: Message = { type: 'agent', content: data.response };
      setMessages([...newMessages, agentMessage]);
      setUserInput('');

      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert(error instanceof Error ? error.message : tr("Une erreur est survenue"));
    } finally {
      setLoading(false);
    }
  };

  const playAudio = async (text: string, index: number) => {
    try {
      // Arrêter l'audio en cours s'il y en a un
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }

      setPlayingAudio(index);
      const response = await fetch('/api/visa-interview-audio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          langue: 'fr-FR',
        }),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      const audio = new Audio(`data:audio/mp3;base64,${data.audio}`);
      audioRef.current = audio;
      audio.play();
      audio.onended = () => {
        setPlayingAudio(null);
        audioRef.current = null;
      };
    } catch (error) {
      alert(tr("Impossible de générer l'audio"));
      setPlayingAudio(null);
    }
  };

  const resetInterview = () => {
    stopAudio();
    stopRecording();
    setMessages([]);
    setCurrentQuestion(0);
    setUserInput('');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}
        className="text-lg text-base-content/65 text-center mb-4"
      >
        {tr("Préparez-vous à votre entretien de visa avec notre simulateur interactif. Répondez aux questions de l'agent consulaire et recevez des retours personnalisés.")}
      </motion.p>
      <p className="mb-10 text-center text-sm text-base-content/50">
        {tr("L'entretien se déroule en français, comme au consulat.")}
      </p>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="bg-base-100 rounded-2xl border border-base-300 shadow-[0_30px_60px_-30px_rgba(22,32,52,0.35)] p-6 mb-8"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="relative w-12 h-12 bg-violet-100 rounded-full flex items-center justify-center">
            <motion.span
              className="absolute inset-0 rounded-full bg-violet-200"
              animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
            <MessageSquare className="relative w-6 h-6 text-violet-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-base-content">{tr('Question')} {currentQuestion + 1}/{questions.length}</h2>
            <p className="text-base-content/60">{tr('Agent consulaire - Ambassade de France')}</p>
          </div>
          <div className="ms-auto hidden h-1.5 w-40 overflow-hidden rounded-full bg-base-200 sm:block">
            <motion.div
              className="h-full origin-left rounded-full bg-gradient-to-r from-primary to-sky-400 rtl:origin-right"
              animate={{ scaleX: (currentQuestion + (messages.length ? 1 : 0)) / questions.length }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </div>
        </div>

        <div className="bg-base-200/60 rounded-xl p-6 mb-6 min-h-[300px] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500">
              <MessageSquare className="w-8 h-8 mx-auto mb-4 text-violet-300" />
              <p className="text-sm md:text-base">
                {tr("Bonjour, je suis l'agent consulaire qui va conduire votre entretien.")}
                <br />
                {tr('Commençons avec la première question...')}
              </p>
            </div>
          ) : (
            <div className="space-y-4 md:space-y-6">
              <AnimatePresence initial={false}>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className={`flex gap-2 md:gap-4 ${
                    msg.type === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`max-w-[85%] md:max-w-[80%] p-3 md:p-4 rounded-xl ${
                      msg.type === 'user'
                        ? 'bg-violet-600 text-white'
                        : 'bg-white border border-gray-200'
                    }`}
                  >
                    <p className="text-sm md:text-base">{msg.content}</p>
                    {msg.type === 'agent' && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => playAudio(msg.content, idx)}
                          disabled={playingAudio !== null}
                          className="text-xs md:text-sm"
                        >
                          {playingAudio === idx ? (
                            <RefreshCcw className="w-3 h-3 md:w-4 md:h-4 animate-spin me-1 md:me-2" />
                          ) : (
                            <Volume2 className="w-3 h-3 md:w-4 md:h-4 me-1 md:me-2" />
                          )}
                          {tr('Écouter')}
                        </Button>
                        {playingAudio === idx && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={stopAudio}
                            className="text-xs md:text-sm"
                          >
                            <Square className="w-3 h-3 md:w-4 md:h-4 me-1 md:me-2" />
                            {tr('Arrêter')}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              </AnimatePresence>
              {loading && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex">
                  <div className="inline-flex gap-1 rounded-xl border border-base-300 bg-base-100 px-4 py-3.5">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-base-content/40"
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <motion.p
            key={currentQuestion}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-sm md:text-base font-medium text-base-content"
            lang="fr"
            dir="ltr"
          >
            {questions[currentQuestion]}
          </motion.p>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 space-y-2">
              <Textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder={tr("Tapez votre réponse...")}
                className="w-full text-sm md:text-base"
                rows={4}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-full md:w-auto text-xs md:text-sm ${
                  isRecording ? 'bg-red-50 text-red-600' : ''
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-3 h-3 md:w-4 md:h-4 me-1 md:me-2" />
                    {tr("Arrêter l'enregistrement")}
                  </>
                ) : (
                  <>
                    <Mic className="w-3 h-3 md:w-4 md:h-4 me-1 md:me-2" />
                    {tr('Répondre en vocal')}
                  </>
                )}
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                onClick={handleUserResponse}
                disabled={loading || !userInput.trim()}
                className="w-full bg-violet-600 hover:bg-violet-700 text-xs md:text-sm"
              >
                {loading ? (
                  <RefreshCcw className="w-3 h-3 md:w-4 md:h-4 animate-spin" />
                ) : (
                  <>
                    <Send className="w-3 h-3 md:w-4 md:h-4 me-1 md:me-2" />
                    {tr('Envoyer')}
                  </>
                )}
              </Button>
              <Button
                onClick={resetInterview}
                variant="outline"
                disabled={loading}
                className="w-full text-xs md:text-sm"
              >
                <RefreshCcw className="w-3 h-3 md:w-4 md:h-4 me-1 md:me-2" />
                {tr('Recommencer')}
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
