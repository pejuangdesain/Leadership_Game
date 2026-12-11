// 10 Stages mapped 1-to-1 with BG lvl 1..10 question.png & answer.png
window.GAME_LEVELS = [
  {
    stage: 1,
    title: "Troli Kardus di Jalur Utama",
    value: "Inisiatif & Kepedulian",
    bgQuestion: "assets/bg/BG lvl 1 question.jpg",
    bgAnswer: "assets/bg/BG lvl 1 answer.jpg",
    question: "Troli kardus menghalangi jalur utama lobi kantor meski bukan tugas divisimu. Apa langkahmu?",
    choices: [
      {
        text: "Menggeser troli ke pinggir lalu mengabari tim logistik dengan sopan",
        isCorrect: true,
        feedback: "Inisiatif nyata dan komunikasi santun membuka jalur tanpa saling menyalahkan."
      },
      {
        text: "Melewati celah sempit saja karena bukan bagian dari jobdesk-ku",
        isCorrect: false,
        feedback: "Sikap 'bukan tugasku' membuat masalah kecil dibiarkan mengganggu banyak orang."
      }
    ]
  },
  {
    stage: 2,
    title: "Printer Macet Jelang Presentasi",
    value: "Problem Solving Operasional",
    bgQuestion: "assets/bg/BG lvl 2 question.jpg",
    bgAnswer: "assets/bg/BG lvl 2 answer.jpg",
    question: "Printer utama macet dan kertas kusut saat banyak rekan antre cetak materi. Apa tindakanmu?",
    choices: [
      {
        text: "Cek kode error, hubungi IT/GA, dan arahkan ke printer cadangan",
        isCorrect: true,
        feedback: "Kamu menangani akar masalah sekaligus langsung memberi solusi alternatif untuk tim."
      },
      {
        text: "Menarik paksa semua kertas tersangkut lalu mengeluh di grup kantor",
        isCorrect: false,
        feedback: "Tindakan panik berisiko merusak mesin lebih parah dan tidak membantu rekan yang antre."
      }
    ]
  },
  {
    stage: 3,
    title: "Pending Approval Checkpoint",
    value: "Prosedur & Negosiasi",
    bgQuestion: "assets/bg/BG lvl 3 question.jpg",
    bgAnswer: "assets/bg/BG lvl 3 answer.jpg",
    question: "Pengajuan izin proyekmu tertahan di meja 'Pending Approval' padahal jadwal tim ketat. Apa sikapmu?",
    choices: [
      {
        text: "Koordinasi prioritas approval sambil kerjakan tahap paralel yang aman",
        isCorrect: true,
        feedback: "Menghormati SOP, bernegosiasi lintas divisi, dan tetap menjaga progres tim."
      },
      {
        text: "Langsung eksekusi proyek tanpa menunggu tanda tangan persetujuan",
        isCorrect: false,
        feedback: "Melompati persetujuan resmi berisiko menimbulkan pelanggaran prosedur bagi seluruh tim."
      }
    ]
  },
  {
    stage: 4,
    title: "Whiteboard Kusut Tanpa Arah",
    value: "Kejelasan Arah (Clarity)",
    bgQuestion: "assets/bg/BG lvl 4 question.jpg",
    bgAnswer: "assets/bg/BG lvl 4 answer.jpg",
    question: "Setelah brainstorming, whiteboard penuh coretan kusut dan tim bingung mulai dari mana. Apa langkahmu?",
    choices: [
      {
        text: "Merangkum jadi 3 prioritas utama lengkap dengan PIC dan targetnya",
        isCorrect: true,
        feedback: "Pemimpin mengubah kekacauan ide menjadi arah eksekusi yang fokus dan jelas."
      },
      {
        text: "Menyuruh tim langsung mengerjakan semua ide di papan sekaligus",
        isCorrect: false,
        feedback: "Jika semua dianggap prioritas, tim akan kelelahan tanpa hasil yang terukur."
      }
    ]
  },
  {
    stage: 5,
    title: "Konflik Panas di Pantry",
    value: "Resolusi Konflik & Empati",
    bgQuestion: "assets/bg/BG lvl 5 question.jpg",
    bgAnswer: "assets/bg/BG lvl 5 answer.jpg",
    question: "Dua anggota tim berdebat panas di area pantry soal pembagian tugas yang dirasa tidak adil. Apa tindakanmu?",
    choices: [
      {
        text: "Ajak ke ruang tenang, dengarkan kedua sisi, lalu atur ulang berbasis data",
        isCorrect: true,
        feedback: "Kamu meredakan emosi, bersikap objektif dengan empati, dan menghasilkan solusi adil."
      },
      {
        text: "Memihak anggota yang lebih senior agar keributan cepat selesai",
        isCorrect: false,
        feedback: "Memihak tanpa mendengar kedua pihak hanya memperdalam konflik dan merusak kepercayaan."
      }
    ]
  },
  {
    stage: 6,
    title: "Layar Komputer DATA ERROR!",
    value: "Integritas & Tanggung Jawab",
    bgQuestion: "assets/bg/BG lvl 6 question.jpg",
    bgAnswer: "assets/bg/BG lvl 6 answer.jpg",
    question: "Kamu menemukan salah input rumus yang memicu 'DATA ERROR!' sejam sebelum rapat penting. Apa sikapmu?",
    choices: [
      {
        text: "Lapor jujur ke senior sambil langsung membawa rencana perbaikan cepat",
        isCorrect: true,
        feedback: "Transparansi yang disertai solusi adalah fondasi utama integritas seorang pemimpin."
      },
      {
        text: "Menutupinya diam-diam dan berharap tidak ketahuan saat rapat",
        isCorrect: false,
        feedback: "Menyembunyikan kesalahan data bisa merusak keputusan besar perusahaan dan kepercayaan tim."
      }
    ]
  },
  {
    stage: 7,
    title: "Karyawan Burnout (Baterai 0%)",
    value: "Menjaga Moral Tim",
    bgQuestion: "assets/bg/BG lvl 7 question.jpg",
    bgAnswer: "assets/bg/BG lvl 7 answer.jpg",
    question: "Anggota tim andalanmu kelelahan berat (burnout) setelah lembur beruntun hingga performanya turun. Apa langkahmu?",
    choices: [
      {
        text: "Ajak bicara empat mata, evaluasi prioritas, dan beri ruang pemulihan",
        isCorrect: true,
        feedback: "Hasil jangka panjang hanya tercapai oleh tim yang sehat, didukung, dan terjaga moralnya."
      },
      {
        text: "Menegurnya keras agar target bulanan perusahaan tidak terganggu",
        isCorrect: false,
        feedback: "Menekan rekan yang sedang burnout justru mempercepat penurunan kinerja dan kehilangan talenta."
      }
    ]
  },
  {
    stage: 8,
    title: "Tembok Dokumen & Deadline",
    value: "Delegasi & Manajemen Waktu",
    bgQuestion: "assets/bg/BG lvl 8 question.jpg",
    bgAnswer: "assets/bg/BG lvl 8 answer.jpg",
    question: "Tumpukan laporan dan deadline kuartal membludak, mustahil selesai jika dicek sendiri semua. Apa solusimu?",
    choices: [
      {
        text: "Delegasikan sesuai kekuatan tim dengan standar jelas dan pantau titik kritis",
        isCorrect: true,
        feedback: "Delegasi yang terarah membangun kepercayaan sekaligus melipatgandakan kapasitas tim."
      },
      {
        text: "Mengerjakan hampir semuanya sendiri sampai larut malam demi sempurna",
        isCorrect: false,
        feedback: "Memborong tugas sendiri membuatmu jadi bottleneck dan menghambat pertumbuhan tim."
      }
    ]
  },
  {
    stage: 9,
    title: "Komplain Besar dari Klien VIP",
    value: "Akuntabilitas & Melindungi Tim",
    bgQuestion: "assets/bg/BG lvl 9 question.jpg",
    bgAnswer: "assets/bg/BG lvl 9 answer.jpg",
    question: "Klien VIP marah besar di lobi soal keterlambatan tim, sementara staf juniormu tampak gugup. Apa tindakanmu?",
    choices: [
      {
        text: "Ambil tanggung jawab penuh, beri solusi konkret, lalu evaluasi internal",
        isCorrect: true,
        feedback: "Pemimpin sejati menjaga kepercayaan klien lewat akuntabilitas sekaligus membina tim di dalam."
      },
      {
        text: "Menjelaskan ke klien bahwa keterlambatan murni kelalaian staf junior",
        isCorrect: false,
        feedback: "Menyalahkan anggota di depan klien menghancurkan rasa aman psikologis seluruh tim."
      }
    ]
  },
  {
    stage: 10,
    title: "Krisis Server Down!",
    value: "Kepemimpinan Krisis",
    bgQuestion: "assets/bg/BG lvl 10 question.jpg",
    bgAnswer: "assets/bg/BG lvl 10 answer.jpg",
    question: "Saat peluncuran produk, server utama mendadak error berasap dan seluruh tim mulai panik. Apa komandomu?",
    choices: [
      {
        text: "Tenangkan tim, bagi komando pemulihan backup & update transparan ke klien",
        isCorrect: true,
        feedback: "Ketenangan, komando terstruktur, dan komunikasi terbuka membawa tim melewati krisis!"
      },
      {
        text: "Ikut panik dan menuntut tim mencari siapa penyebab server jatuh dulu",
        isCorrect: false,
        feedback: "Mencari kambing hitam di tengah krisis melumpuhkan fokus saat setiap detik sangat berharga."
      }
    ]
  }
];
