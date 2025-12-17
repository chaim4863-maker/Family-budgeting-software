import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';

interface AddItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string) => void;
  groupName: string;
}

export function AddItemModal({ isOpen, onClose, onAdd, groupName }: AddItemModalProps) {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim());
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`הוספת פריט ל-${groupName}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="item-name" className="block text-sm font-medium text-gray-700 mb-2 text-right">
            שם הפריט
          </label>
          <input
            ref={inputRef}
            id="item-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-right"
            placeholder="לדוגמה: משכורת, קניות"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
          >
            ביטול
          </button>
          <button
            type="submit"
            disabled={!name.trim()}
            className="flex-1 px-4 py-3 bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-lg transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            הוספה
          </button>
        </div>
      </form>
    </Modal>
  );
}
