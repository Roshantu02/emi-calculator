"use client";

import React, { useState } from "react";
import { Form, InputNumber, Select, Button, Card, Divider, message, ConfigProvider, Modal, Input } from "antd";

const { Option } = Select;

interface EMIData {
  loanAmount: number;
  interestRate: number;
  tenure: number;
  tenureType: "months" | "years";
  emi: number;
  totalInterest: number;
  totalPayment: number;
}

function UserDetailsModal({ open, onCancel, onSubmit, loading }: {
  open: boolean;
  onCancel: () => void;
  onSubmit: (values: { name: string; phone: string }) => Promise<void>;
  loading: boolean;
}) {
  const [form] = Form.useForm();

  const handleFinish = async (values: { name: string; phone: string }) => {
    await onSubmit(values);
    form.resetFields();
  };

  return (
    <Modal title="Save Your Calculation" open={open} onCancel={onCancel} footer={null} destroyOnClose>
      <div className="mb-4 text-gray-600">
        Please provide your details to save this EMI calculation and receive an email copy.
      </div>
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item name="name" label="Full Name" rules={[{ required: true, message: "Please enter your full name" }]}>
          <Input placeholder="John Doe" size="large" />
        </Form.Item>
        <Form.Item
          name="phone"
          label="Phone Number"
          rules={[
            { required: true, message: "Please enter your phone number" },
            { pattern: /^\+?[1-9]\d{1,14}$/, message: "Please enter a valid phone number" },
          ]}
        >
          <Input placeholder="+1234567890" size="large" />
        </Form.Item>
        <Form.Item className="mb-0 text-right">
          <Button onClick={onCancel} className="mr-2">Cancel</Button>
          <Button type="primary" htmlType="submit" loading={loading} style={{ backgroundColor: "#fa8c16", borderColor: "#fa8c16" }}>
            Save Details
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
}

function EmiCalculator() {
  const [form] = Form.useForm();
  const [emiData, setEmiData] = useState<EMIData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const calculateEMI = (values: any) => {
    const { loanAmount, interestRate, tenure, tenureType } = values;
    const p = loanAmount;
    const r = interestRate / 12 / 100;
    const n = tenureType === "years" ? tenure * 12 : tenure;

    if (p <= 0 || interestRate <= 0 || n <= 0) {
      message.error("Please enter values greater than 0");
      return;
    }

    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayment = emi * n;
    const totalInterest = totalPayment - p;

    setEmiData({ loanAmount, interestRate, tenure, tenureType, emi, totalInterest, totalPayment });
  };

  const handleSaveDetails = async (userDetails: { name: string; phone: string }) => {
    if (!emiData) return;
    setLoading(true);
    try {
      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...userDetails, ...emiData }),
      });

      if (!response.ok) throw new Error("Failed to save data");

      message.success("Details saved successfully! Check your email.");
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      message.error("An error occurred while saving your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="grid md:grid-cols-2 gap-8">
        <Card className="shadow-lg border-t-4 border-t-primary rounded-xl">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">EMI Calculator</h2>
          <Form form={form} layout="vertical" onFinish={calculateEMI} initialValues={{ tenureType: "years" }}>
            <Form.Item name="loanAmount" label="Loan Amount" rules={[{ required: true, message: "Please enter loan amount" }]}>
              <InputNumber className="w-full" size="large" formatter={(value) => `$ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")} parser={(value) => value!.replace(/\$\s?|(,*)/g, "") as any} min={0} />
            </Form.Item>
            <Form.Item name="interestRate" label="Interest Rate (% per year)" rules={[{ required: true, message: "Please enter interest rate" }]}>
              <InputNumber className="w-full" size="large" min={0} max={100} step={0.1} />
            </Form.Item>
            <div className="flex gap-4">
              <Form.Item name="tenure" label="Loan Tenure" className="flex-1" rules={[{ required: true, message: "Please enter tenure" }]}>
                <InputNumber className="w-full" size="large" min={1} />
              </Form.Item>
              <Form.Item name="tenureType" label="&nbsp;" className="w-32">
                <Select size="large">
                  <Option value="months">Months</Option>
                  <Option value="years">Years</Option>
                </Select>
              </Form.Item>
            </div>
            <Button type="primary" htmlType="submit" size="large" className="w-full mt-4">Calculate EMI</Button>
          </Form>
        </Card>

        <Card className="shadow-lg bg-gray-50 border border-gray-100 rounded-xl flex flex-col justify-center">
          {emiData ? (
            <div className="text-center animate-fade-in">
              <h3 className="text-xl font-medium text-gray-500 mb-2">Monthly EMI</h3>
              <div className="text-4xl font-bold text-primary mb-6">${emiData.emi.toFixed(2)}</div>
              <Divider />
              <div className="grid grid-cols-2 gap-4 text-left px-4">
                <div>
                  <div className="text-gray-500 text-sm">Total Interest</div>
                  <div className="text-lg font-semibold text-gray-800">${emiData.totalInterest.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-sm">Total Payment</div>
                  <div className="text-lg font-semibold text-gray-800">${emiData.totalPayment.toFixed(2)}</div>
                </div>
              </div>
              <Button type="primary" size="large" className="mt-8 w-full shadow-md hover:shadow-lg transition-shadow" style={{ backgroundColor: "#fa8c16", borderColor: "#fa8c16" }} onClick={() => setIsModalOpen(true)}>
                Save Details
              </Button>
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <p>Enter your loan details to see the breakdown here.</p>
            </div>
          )}
        </Card>
      </div>
      <UserDetailsModal open={isModalOpen} onCancel={() => setIsModalOpen(false)} onSubmit={handleSaveDetails} loading={loading} />
    </div>
  );
}

export default function Home() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: "#1890ff",
          colorInfo: "#1890ff",
          colorSuccess: "#52c41a",
          colorWarning: "#faad14",
          colorError: "#f5222d",
          borderRadius: 8,
          fontFamily: "Inter, sans-serif",
        },
        components: {
          Button: {
            colorPrimary: "#1890ff",
            colorPrimaryHover: "#40a9ff",
            colorPrimaryActive: "#096dd9",
            algorithm: true,
          },
        },
      }}
    >
      <main className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 md:p-24 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-3xl -z-10" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-orange-100/50 blur-3xl -z-10" />
        <div className="w-full max-w-5xl text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Smart <span className="text-primary">EMI</span> Calculator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Plan your loans effortlessly. Calculate your monthly installments, total interest, and complete payment breakdown in seconds.
          </p>
        </div>
        <EmiCalculator />
      </main>
    </ConfigProvider>
  );
}
