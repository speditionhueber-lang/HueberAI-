const fs = require('fs');
let code = fs.readFileSync('src/components/MailKalenderTab.tsx', 'utf8');

const target1 = `  const handleSendEmail = async (isDraft = false) => {
    try {
      setIsSending(true);`;
      
const replacement1 = `  const handleSendEmail = async (isDraft = false) => {
    try {
      setIsSending(true);
      const token = localStorage.getItem('ms_graph_access_token');`;
      
code = code.replace(target1, replacement1);

// Now for X and GlobalDeleteDialog
// 'X' in MailKalenderTab 938:
const target2 = `X } from 'lucide-react';`;
const replacement2 = `X, Trash2 } from 'lucide-react';\nimport { GlobalDeleteDialog } from '@/src/components/GlobalDeleteDialog';`;

// Wait, the error is Cannot find name X. It might be used as a component <X />.
// Also handleDeleteEmail is missing.
fs.writeFileSync('src/components/MailKalenderTab.tsx', code);
