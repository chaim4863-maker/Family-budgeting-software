import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './Modal';
import type { BudgetType } from '../types';

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (name: string, type: BudgetType) => void;
}

export function AddCategoryModal({ isOpen, onClose, onAdd }: AddCategoryModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<BudgetType>('expense');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setType('expense');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), type);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="הוספת קבוצה חדשה">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-2 text-right">
            שם הקבוצה
          </label>
          <input
            ref={inputRef}
            id="category-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 text-right"
            placeholder="לדוגמה: הוצאות בית"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3 text-right">
            סוג הקבוצה
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('income')}
              className={`px-4 py-3 rounded-lg border-2 transition-all font-medium ${
                type === 'income'
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}
            >
              הכנסות
            </button>
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`px-4 py-3 rounded-lg border-2 transition-all font-medium ${
                type === 'expense'
                  ? 'border-amber-500 bg-amber-50 text-amber-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}
            >
              הוצאות
            </button>
          </div>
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
