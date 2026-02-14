"use client";

import { useMemo } from "react";
import Tabs from "./Tabs";
import AddressList from "./AddressList";
import TransactionList from "./TransactionList";
import type { Transaction, XpubToken } from "@/types/nownodes";
import type { ChainConfig } from "@/lib/chains";
import type { DerivedAddress } from "@/lib/derive";

interface XpubTabsProps {
  tokens: XpubToken[];
  transactions: Transaction[];
  chain: ChainConfig;
  page: number;
  totalPages: number;
  basePath: string;
  derivedAddresses: DerivedAddress[] | null;
  xpub: string;
}

export default function XpubTabs({
  tokens,
  transactions,
  chain,
  page,
  totalPages,
  basePath,
  derivedAddresses,
  xpub,
}: XpubTabsProps) {
  const addressMap = useMemo(() => {
    if (!derivedAddresses) return undefined;
    const map = new Map<string, DerivedAddress>();
    for (const addr of derivedAddresses) {
      map.set(addr.address, addr);
    }
    return map;
  }, [derivedAddresses]);

  const tabs = [
    { id: "addresses", label: "Addresses", count: tokens.length },
    { id: "transactions", label: "Transactions" },
  ];

  return (
    <Tabs tabs={tabs} defaultTab="addresses">
      {(activeTab) => (
        <>
          {activeTab === "addresses" && (
            <AddressList tokens={tokens} chain={chain} xpub={xpub} />
          )}
          {activeTab === "transactions" && (
            <TransactionList
              transactions={transactions}
              chain={chain}
              page={page}
              totalPages={totalPages}
              basePath={basePath}
              addressMap={addressMap}
              xpub={xpub}
            />
          )}
        </>
      )}
    </Tabs>
  );
}
