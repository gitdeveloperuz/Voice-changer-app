import React, { useRef, useEffect } from 'react';

interface VisualizerProps {
  analyserNode: AnalyserNode | null;
  color: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ analyserNode, color }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserNode) return;

    const canvasCtx = canvas.getContext('2d');
    if (!canvasCtx) return;

    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let animationFrameId: number;

    const draw = () => {
      animationFrameId = requestAnimationFrame(draw);
      analyserNode.getByteFrequencyData(dataArray);

      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
      const barWidth = (canvas.width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.8;
        
        const colorMap: { [key: string]: string } = {
          cyan: '0, 255, 255', fuchsia: '255, 0, 255', lime: '0, 255, 0', amber: '255, 191, 0',
          sky: '14, 165, 233', red: '239, 68, 68', emerald: '16, 185, 129', rose: '244, 63, 94',
          indigo: '99, 102, 241', teal: '20, 184, 166', orange: '249, 115, 22', purple: '168, 85, 247',
        };
        const rgb = colorMap[color] || '0, 255, 255';

        canvasCtx.fillStyle = `rgba(${rgb}, 0.7)`;
        canvasCtx.shadowColor = `rgb(${rgb})`;
        canvasCtx.shadowBlur = 10;
        
        canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 2; // Add spacing between bars
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [analyserNode, color]);

  return <canvas ref={canvasRef} width="300" height="80" className="w-full h-20" />;
};

export default Visualizer;