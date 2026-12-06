import type { Guest, Invite, RsvpStatus, Side, Tag } from '@/types';

/*
 * Seed rows: name | household | side | tags | events | adults | children | phone? | addedBy
 * events letters: d=dholki m=mehndi b=baraat w=walima
 * Deliberate test cases:
 *  - Imran Sheikh / Muhammad Imran Shaikh and Ayesha Siddiq / Aisha Siddique share a phone number
 *  - Ali Raza / Raza Ali match by reordered name
 *  - Walima invited headcount exceeds its capacity (110)
 */
const rows = `
Nasir Ahmed Chaudhry|Nasir Chaudhry household|B|family,elders,vip|dmbw|2|0||Farah Chaudhry
Rukhsana Kausar|Rukhsana Kausar|B|family,elders|dmbw|1|0||Farah Chaudhry
Zubair Chaudhry|Zubair Chaudhry household|B|family|dmbw|2|2||Farah Chaudhry
Fahad Chaudhry|Fahad Chaudhry household|B|family|dmbw|2|1||Hamza Chaudhry
Maryam Chaudhry|Maryam Chaudhry|B|family,friends|dmbw|1|0||Hamza Chaudhry
Dr. Aslam Pervaiz|Pervaiz household|B|family,vip|mbw|2|0||Farah Chaudhry
Hina Pervaiz|Hina Pervaiz|B|family|dmbw|1|0||Sana Malik
Khalid Mehmood|Khalid Mehmood household|B|family|dmbw|2|3||Farah Chaudhry
Asif Rauf|Asif Rauf household|B|family|mbw|2|2||Sana Malik
Waqar Ahmed|Waqar Ahmed household|B|family|mbw|2|1||Hamza Chaudhry
Mahnoor Qureshi|Mahnoor Qureshi|B|friends|dmb|1|0||Sana Malik
Zainab Fatima|Zainab Fatima|B|friends|dmb|1|0||Sana Malik
Hira Anwar|Hira Anwar|B|friends|dm|1|0||Sana Malik
Laiba Nadeem|Laiba Nadeem|B|friends|dmb|1|0||Sana Malik
Sidra Imtiaz|Sidra Imtiaz|B|friends|mb|1|0||Sana Malik
Komal Rashid|Komal Rashid|B|friends|mb|2|0||Sana Malik
Ayesha Siddiq|Ayesha Siddiq|B|friends|dmb|1|0|0312-4478120|Sana Malik
Aisha Siddique|Aisha Siddique|B|friends|mbw|1|0|0312 4478120|Hamza Chaudhry
Imran Sheikh|Sheikh household|G|family|mbw|2|2|0333-4021177|Bilal Siddiqui
Muhammad Imran Shaikh|Sheikh family|G|family|bw|2|2|0333 4021177|Hamza Chaudhry
Abdul Rehman Butt|Rehman Butt household|G|family,elders,vip|mbw|2|0||Bilal Siddiqui
Fozia Rehman|Fozia Rehman|G|family,elders|mbw|1|0||Bilal Siddiqui
Shahid Hameed|Shahid Hameed household|G|family|mbw|2|2||Bilal Siddiqui
Kamran Butt|Kamran Butt household|G|family|mbw|2|1||Bilal Siddiqui
Haji Bashir Ahmad|Bashir household|G|family,elders,vip|mbw|2|0||Bilal Siddiqui
Mubashir Butt|Mubashir Butt household|G|family|bw|2|2||Hamza Chaudhry
Adnan Butt|Adnan Butt household|G|family|mbw|2|1||Bilal Siddiqui
Rizwan Hameed|Rizwan Hameed|G|family|bw|1|0||Bilal Siddiqui
Zahida Bashir|Zahida Bashir|G|family,elders|mbw|1|0||Bilal Siddiqui
Hassan Raza|Hassan Raza|G|friends|mb|1|0||Bilal Siddiqui
Talha Javed|Talha Javed|G|friends|mb|1|0||Bilal Siddiqui
Usman Ghani|Usman Ghani|G|friends|mb|1|0||Bilal Siddiqui
Danish Iqbal|Danish Iqbal|G|friends|b|1|0||Bilal Siddiqui
Awais Malik|Awais Malik|G|friends|mb|2|0||Bilal Siddiqui
Saad Bin Tariq|Saad Bin Tariq|G|friends|mb|1|0||Bilal Siddiqui
Faizan Ali|Faizan Ali|G|friends|b|1|0||Bilal Siddiqui
Daniel Yousaf|Daniel Yousaf|G|friends|mb|2|0||Bilal Siddiqui
Ali Raza|Ali Raza|G|friends|mbw|1|0||Bilal Siddiqui
Raza Ali|Raza Ali|B|friends|bw|1|0||Sana Malik
Anwar ul Haq|Anwar ul Haq household|B|vip,elders|bw|2|0||Farah Chaudhry
Ch. Ghulam Rasool|Rasool household|B|vip,elders|dmbw|2|0||Farah Chaudhry
Ghazala Sultana|Ghazala Sultana|B|elders|dmw|1|0||Farah Chaudhry
Mian Waheed|Waheed household|G|vip|bw|2|0||Bilal Siddiqui
Naveed Akhtar|Naveed Akhtar household|B|family|mbw|2|2||Hamza Chaudhry
Sohail Anjum|Sohail Anjum household|B|friends|bw|2|1||Hamza Chaudhry
Irfan Yousuf|Irfan Yousuf household|G|friends|bw|2|0||Bilal Siddiqui
Samina Asif|Samina Asif|B|family|mbw|1|0||Sana Malik
Rabia Waqar|Rabia Waqar|B|family|mbw|1|0||Sana Malik
Nighat Zubair|Nighat Zubair|B|family|dmbw|1|0||Farah Chaudhry
Shaista Aslam|Shaista Aslam|B|family|mbw|1|0||Farah Chaudhry
Tahira Khalid|Tahira Khalid|B|family|dmbw|1|0||Farah Chaudhry
Nusrat Shahid|Nusrat Shahid|G|family|mbw|1|0||Bilal Siddiqui
Uzma Kamran|Uzma Kamran|G|family|mbw|1|0||Bilal Siddiqui
Sumaira Mubashir|Sumaira Mubashir|G|family|bw|1|0||Bilal Siddiqui
Farzana Adnan|Farzana Adnan|G|family|mbw|1|0||Bilal Siddiqui
Tehmina Sohail|Tehmina Sohail|B|friends|bw|1|0||Sana Malik
Shazia Naveed|Shazia Naveed|B|family|mbw|1|0||Sana Malik
Ramsha Tariq|Ramsha Tariq|B|friends|dm|1|0||Sana Malik
Begum Salma Anwar|Salma Anwar|B|vip,elders|bw|1|0||Farah Chaudhry
Mrs. Parveen Rasool|Parveen Rasool|B|vip,elders|dmbw|1|0||Farah Chaudhry
`.trim().split('\n');

const EVENT_IDS: Record<string, string> = { d: 'ev-dholki', m: 'ev-mehndi', b: 'ev-baraat', w: 'ev-walima' };

/** Deterministic status so the seed looks the same on every machine. */
const statusFor = (i: number, j: number): RsvpStatus => {
  const n = (i * 7 + j * 3) % 10;
  return n < 5 ? 'confirmed' : n < 8 ? 'pending' : 'declined';
};

export const seedGuests: Guest[] = rows.map((line, i) => {
  const [name, household, side, tags, ev, adults, children, phone, addedBy] = line.split('|');
  const invites: Invite[] = ev.split('').map((c, j) => {
    const status = statusFor(i, j);
    return {
      eventId: EVENT_IDS[c],
      status,
      adults: Number(adults),
      children: Number(children),
    };
  });
  const day = String(1 + (i % 27)).padStart(2, '0');
  return {
    id: `g-${String(i + 1).padStart(3, '0')}`,
    name,
    household,
    phone: phone || `03${10 + ((i * 13) % 40)}-${String(2000000 + i * 73211).slice(0, 7)}`,
    side: (side === 'B' ? 'bride' : 'groom') as Side,
    tags: tags.split(',') as Tag[],
    invites,
    addedBy,
    createdAt: `2026-11-${day}T10:00:00+05:00`,
  };
});
