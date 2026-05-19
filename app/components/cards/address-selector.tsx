"use client";

interface Address {
  id: string;
  label: string;
  address: string;
  phone: string;
  isDefault: boolean;
}

interface AddressSelectorProps {
  addresses: Address[];
  onSelect: (addressId: string) => void;
}

export function AddressSelector({ addresses, onSelect }: AddressSelectorProps) {
  return (
    <div className="w-full max-w-sm rounded-xl border border-gray-100 bg-white shadow-sm p-4 my-2">
      <h3 className="font-semibold text-base text-gray-900 mb-3">
        📍 选择配送地址
      </h3>
      <div className="space-y-2">
        {addresses.map((addr) => (
          <button
            key={addr.id}
            onClick={() => onSelect(addr.id)}
            className="w-full text-left p-3 rounded-lg border border-gray-100 hover:border-orange-300 hover:bg-orange-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600 font-medium">
                {addr.label}
              </span>
              {addr.isDefault && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-100 text-orange-600">
                  默认
                </span>
              )}
            </div>
            <p className="text-sm text-gray-700 mt-1.5 line-clamp-1">
              {addr.address}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{addr.phone}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
