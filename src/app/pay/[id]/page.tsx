"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { GraduationCap, CheckCircle, CreditCard } from "lucide-react";

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PaymentContent />
    </Suspense>
  );
}

function PaymentContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [isPaid, setIsPaid] = useState(false);

  const amount = searchParams.get("amount") ?? "0";
  const product = searchParams.get("product") ?? "Course";
  const tier = searchParams.get("tier") ?? "";

  if (isPaid) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Payment Successful!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Welcome to SkillSprint Academy! Your enrollment in {product} ({tier}) is confirmed.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            This is a test payment. No actual charges were made.
          </p>
          <p className="text-xs text-gray-400 mt-4">
            Payment ID: {params.id as string}
          </p>
          <a
            href="/"
            className="mt-6 inline-block bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">
              SkillSprint Academy
            </h1>
            <p className="text-xs text-gray-500">Test Payment</p>
          </div>
        </div>

        <div className="border-t border-b dark:border-gray-700 py-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600 dark:text-gray-400">Course</span>
            <span className="font-medium text-gray-900 dark:text-white">{product}</span>
          </div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600 dark:text-gray-400">Tier</span>
            <span className="font-medium text-gray-900 dark:text-white">{tier}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">Amount</span>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">
              ₹{Number(amount).toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-6">
          <p className="text-xs text-amber-700 dark:text-amber-300">
            This is a test payment page. No actual payment will be processed. Click the button below to simulate a successful payment.
          </p>
        </div>

        <button
          onClick={() => setIsPaid(true)}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
        >
          <CreditCard className="w-5 h-5" />
          Pay ₹{Number(amount).toLocaleString("en-IN")} (Test Mode)
        </button>

        <p className="text-xs text-gray-400 text-center mt-4">
          Payment ID: {params.id as string}
        </p>
      </div>
    </div>
  );
}
