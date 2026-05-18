import Image from 'next/image';

export function Header() {
  return (
    <div className="flex items-start justify-between border-b bg-white px-6 py-4 shadow-sm">
      
      {/* LEFT SIDE: Title */}
      <div>
        <h1 className="text-2xl font-bold text-green-800">
          Motshelo Management System
        </h1>
        <p className="text-sm text-slate-500">
          Group savings, loans and distribution tracker
        </p>
      </div>

      {/* RIGHT SIDE: Logo + Details */}
      <div className="flex flex-col items-end gap-3 text-right">
        
        <Image
          src="/logo.png"
          alt="Group Logo"
          width={80}
          height={80}
          className="rounded-lg object-contain"
        />

        <div className="text-xs text-slate-600 leading-tight">
          <p className="font-semibold text-slate-700">Kamgello K Maatholla</p>
          <p>Orange Money: 7723687852</p>
          <p>Pay to Cell: 7747897625</p>
        </div>

      </div>
    </div>
  );
}