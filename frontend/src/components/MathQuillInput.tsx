import React, { useEffect, useRef } from 'react';
import { addStyles, EditableMathField, MathField } from 'react-mathquill';

addStyles();

interface MathQuillInputProps {
  value: string;
  onChange: (latex: string) => void;
  placeholder?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

const MathQuillInput: React.FC<MathQuillInputProps> = ({
  value,
  onChange,
  placeholder = 'Enter your answer',
  disabled = false,
  autoFocus = false,
}) => {
  const mathFieldRef = useRef<MathField | null>(null);

  useEffect(() => {
    if (autoFocus && mathFieldRef.current) {
      mathFieldRef.current.focus();
    }
  }, [autoFocus]);

  return (
    <div className="w-full relative">
      <EditableMathField
        latex={value}
        onChange={(mathField: MathField) => {
          onChange(mathField.latex());
        }}
        mathquillDidMount={(mathField: MathField) => {
          mathFieldRef.current = mathField;
          if (autoFocus) {
            mathField.focus();
          }
        }}
        config={{
          spaceBehavesLikeTab: true,
          leftRightIntoCmdGoes: 'up',
          restrictMismatchedBrackets: true,
          supSubsRequireOperand: true,
          autoCommands: 'pi theta sqrt sum',
          autoOperatorNames: 'sin cos tan',
        }}
        className={`
          w-full px-6 py-4 rounded-xl bg-white text-gray-800
          focus:outline-none focus:ring-4 focus:ring-white/50
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        style={{
          minHeight: '60px',
          border: 'none',
          fontSize: '24px',
          lineHeight: '1.5',
        }}
      />
      {value.trim() === '' && !disabled && (
          <div 
          className="absolute top-1/2 left-8 transform -translate-y-1/2 text-gray-400 pointer-events-none text-lg"
          style={{ zIndex: 1 }}
        >
          {placeholder}
        </div>
      )}
    </div>
  );
};

export default MathQuillInput;