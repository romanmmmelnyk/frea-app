"use client";

import React, { useState } from 'react';
import { AddressPickerModal } from './AddressPickerModal';
import { Button } from './button';

export function AddressPickerModalDemo() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <div className="p-8 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-[#0F172A] mb-4">
          Address Picker Modal Demo
        </h1>
        <p className="text-[rgba(15,23,42,0.72)] max-w-2xl mx-auto">
          This demonstrates the full-screen AddressPickerModal component with glass background, 
          close button, and portal rendering. The modal overlays everything and can be closed 
          by clicking the X button, pressing Escape, or clicking the backdrop.
        </p>
      </div>

      <div className="flex justify-center">
        <Button 
          onClick={openModal}
          className="px-8 py-3 text-lg"
        >
          Open Address Picker Modal
        </Button>
      </div>

      <div className="max-w-2xl mx-auto p-6 bg-[#F7F7FB] rounded-2xl border border-[rgba(15,23,42,0.08)]">
        <h2 className="text-xl font-semibold text-[#0F172A] mb-3">Features</h2>
        <ul className="space-y-2 text-[rgba(15,23,42,0.72)]">
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4F56E5] rounded-full"></span>
            Full-screen modal with glass background
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4F56E5] rounded-full"></span>
            Close button in top-right corner
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4F56E5] rounded-full"></span>
            Portal rendering (overlays everything)
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4F56E5] rounded-full"></span>
            Escape key support
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4F56E5] rounded-full"></span>
            Backdrop click to close
          </li>
          <li className="flex items-center gap-2">
            <span className="w-2 h-2 bg-[#4F56E5] rounded-full"></span>
            Body scroll prevention when open
          </li>
        </ul>
      </div>

      <AddressPickerModal 
        isOpen={isModalOpen} 
        onClose={closeModal}
      />
    </div>
  );
}
