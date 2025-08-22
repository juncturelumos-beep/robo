'use client';

import { useState, useRef } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function AudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const saveToFirestore = async () => {
    if (!audioURL) return;
    
    setIsSaving(true);
    try {
      // Convert audio blob to base64
      const response = await fetch(audioURL);
      const audioBlob = await response.blob();
      
      // Convert to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(audioBlob);
      });
      
      const base64Audio = await base64Promise;
      
      // Save to Firestore
      const audioDoc = {
        audioData: base64Audio,
        fileName: `audio_${Date.now()}.wav`,
        timestamp: serverTimestamp(),
        fileSize: audioBlob.size,
        mimeType: audioBlob.type
      };
      
      const docRef = await addDoc(collection(db, 'audioRecordings'), audioDoc);
      
      console.log('Audio saved to Firestore:', docRef.id);
      alert('Audio saved successfully!');
      
      // Clean up
      URL.revokeObjectURL(audioURL);
      setAudioURL(null);
    } catch (error) {
      console.error('Error saving audio:', error);
      alert('Error saving audio');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg bg-white shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Audio Recorder</h3>
      
      <div className="space-y-4">
        {!isRecording ? (
          <button
            onClick={startRecording}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Start Recording
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Stop Recording
          </button>
        )}

        {audioURL && (
          <div className="space-y-2">
            <audio controls src={audioURL} className="w-full" />
            <button
              onClick={saveToFirestore}
              disabled={isSaving}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save to Firestore'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 
