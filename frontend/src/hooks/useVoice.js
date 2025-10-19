import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
export function useVoice(){ 
  const { transcript, listening, resetTranscript } = useSpeechRecognition();
  function start(language='ru-RU'){ SpeechRecognition.startListening({ continuous: false, language }); }
  function stop(){ SpeechRecognition.stopListening(); }
  return { transcript, listening, resetTranscript, start, stop };
}
