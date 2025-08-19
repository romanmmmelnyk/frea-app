"use client";

import { useState } from 'react';
import { CreditCard, Check, Crown, Zap, BarChart3, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function BillingPage() {
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro'>('free');

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for getting started with property insights',
      features: [
        'Up to 10 chats per month',
        'Basic property analysis',
        'Standard response time',
        'Community support'
      ],
      icon: Zap,
      popular: false
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$29',
      period: 'per month',
      description: 'Advanced features for serious property investors',
      features: [
        'Unlimited chats',
        'Advanced analytics & reports',
        'Priority response time',
        'Priority support',
        'Custom insights dashboard',
        'Export capabilities'
      ],
      icon: Crown,
      popular: true
    }
  ];

  const usageData = [
    { label: 'Chats Used', value: '7', total: '10', unit: 'chats' },
    { label: 'Storage Used', value: '2.3', total: '5', unit: 'GB' },
    { label: 'API Calls', value: '156', total: '500', unit: 'calls' }
  ];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="border-b border-[color:var(--color-surface-divider)] pb-6">
        <h1 className="text-3xl font-bold text-[color:var(--color-text-high)]">Billing & Plans</h1>
        <p className="text-[color:var(--color-text-med)] mt-2">Choose the plan that fits your needs and manage your subscription</p>
      </div>

      {/* Current Plan & Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Plan */}
        <div className="lg:col-span-2 p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[color:var(--color-text-high)]">Current Plan</h2>
            <Button 
              variant="outline" 
              className="flex items-center space-x-2"
            >
              <ExternalLink size={16} />
              <span>Manage Billing</span>
            </Button>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-[color:var(--color-brand-primary)] rounded-xl flex items-center justify-center">
              <Crown size={24} className="text-[color:var(--color-brand-primary-on)]" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[color:var(--color-text-high)]">Pro Plan</h3>
              <p className="text-[color:var(--color-text-med)]">$29/month • Next billing: Dec 15, 2024</p>
              <p className="text-sm text-[color:var(--color-text-muted)]">You're on our most popular plan</p>
            </div>
          </div>
        </div>

        {/* Usage Widget */}
        <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)]">
          <div className="flex items-center space-x-2 mb-4">
            <BarChart3 size={20} className="text-[color:var(--color-text-med)]" />
            <h3 className="text-lg font-semibold text-[color:var(--color-text-high)]">Usage This Month</h3>
          </div>
          
          <div className="space-y-4">
            {usageData.map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-[color:var(--color-text-med)]">{item.label}</span>
                  <span className="text-[color:var(--color-text-high)] font-medium">
                    {item.value}/{item.total} {item.unit}
                  </span>
                </div>
                <div className="w-full bg-[color:var(--color-surface-divider)] rounded-full h-2">
                  <div 
                    className="bg-[color:var(--color-brand-primary)] h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.min((parseFloat(item.value) / parseFloat(item.total)) * 100, 100)}%` 
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Plan Selection */}
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[color:var(--color-text-high)]">Choose Your Plan</h2>
          <p className="text-[color:var(--color-text-med)] mt-2">Upgrade or downgrade your plan at any time</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative p-6 rounded-xl border-2 transition-all duration-200 cursor-pointer ${
                selectedPlan === plan.id
                  ? 'border-[color:var(--color-brand-primary)] bg-[color:var(--color-surface-base)] shadow-lg'
                  : 'border-[color:var(--color-surface-divider)] bg-[color:var(--color-surface-subtle)] hover:border-[color:var(--color-surface-divider-hover)]'
              }`}
              onClick={() => setSelectedPlan(plan.id as 'free' | 'pro')}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-[color:var(--color-brand-primary)] text-[color:var(--color-brand-primary-on)] text-xs font-semibold px-3 py-1 rounded-full">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="text-center mb-6">
                <div className={`w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center ${
                  plan.id === 'pro' 
                    ? 'bg-[color:var(--color-brand-primary)]' 
                    : 'bg-[color:var(--color-surface-divider)]'
                }`}>
                  <plan.icon 
                    size={24} 
                    className={plan.id === 'pro' 
                      ? 'text-[color:var(--color-brand-primary-on)]' 
                      : 'text-[color:var(--color-text-med)]'
                    } 
                  />
                </div>
                
                <h3 className="text-xl font-bold text-[color:var(--color-text-high)] mb-2">{plan.name}</h3>
                <div className="mb-2">
                  <span className="text-3xl font-bold text-[color:var(--color-text-high)]">{plan.price}</span>
                  <span className="text-[color:var(--color-text-med)] ml-1">{plan.period}</span>
                </div>
                <p className="text-[color:var(--color-text-med)] text-sm">{plan.description}</p>
              </div>
              
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-3">
                    <Check size={16} className="text-[color:var(--color-brand-primary)] flex-shrink-0" />
                    <span className="text-[color:var(--color-text-high)] text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button
                className={`w-full ${
                  selectedPlan === plan.id
                    ? 'bg-[color:var(--color-brand-primary)] hover:bg-[color:var(--color-brand-primary-hover)] text-[color:var(--color-brand-primary-on)]'
                    : 'bg-[color:var(--color-surface-base)] hover:bg-[color:var(--color-surface-subtle)] text-[color:var(--color-text-high)] border border-[color:var(--color-surface-divider)]'
                }`}
              >
                {selectedPlan === plan.id ? 'Current Plan' : plan.id === 'free' ? 'Stay on Free' : 'Upgrade to Pro'}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Billing Info */}
      <div className="p-6 bg-[color:var(--color-surface-base)] rounded-xl border border-[color:var(--color-surface-divider)]">
        <h3 className="text-lg font-semibold text-[color:var(--color-text-high)] mb-4">Billing Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-[color:var(--color-text-med)]">Payment Method</span>
              <span className="text-[color:var(--color-text-high)] font-medium">•••• •••• •••• 4242</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[color:var(--color-text-med)]">Billing Cycle</span>
              <span className="text-[color:var(--color-text-high)] font-medium">Monthly</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-[color:var(--color-text-med)]">Next Invoice</span>
              <span className="text-[color:var(--color-text-high)] font-medium">Dec 15, 2024</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[color:var(--color-text-med)]">Amount</span>
              <span className="text-[color:var(--color-text-high)] font-medium">$29.00</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
