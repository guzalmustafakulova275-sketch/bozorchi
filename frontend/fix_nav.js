const fs = require('fs');
const path = require('path');

const directory = "c:/bozorchi/frontend";

fs.readdirSync(directory).forEach(filename => {
    if (filename.endsWith('.html')) {
        const filepath = path.join(directory, filename);
        let content = fs.readFileSync(filepath, 'utf8');
        let modified = false;

        const oldNav = /<nav class="md:hidden fixed bottom-0 left-0 w-full bg-\[#075940\] rounded-t-3xl shadow-\[0_-10px_30px_rgba\(0,0,0,0\.5\)\] z-50 px-6 py-2 pb-5">\s*<div class="flex justify-between items-end">[\s\S]*?<\/div>\s*<\/nav>/g;

        const newNav = `<nav class="md:hidden fixed bottom-0 left-0 w-full bg-[#075940] rounded-t-3xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)] z-50 px-6 h-[72px]">
    <div class="flex justify-between items-center h-full">
      <a href="dashboard.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">
        <i class="fas fa-home text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Asosiy</span>
      </a>
      <a href="debts.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">
        <i class="fas fa-wallet text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Qarzlar</span>
      </a>
      <!-- Center Elevated Button -->
      <div class="relative flex justify-center w-16 h-full">
        <a href="sales.html" class="absolute -top-6 bg-accent w-16 h-16 rounded-full flex items-center justify-center text-[#075940] text-2xl shadow-xl shadow-accent/40 hover:scale-105 transition-transform z-50">
          <i class="fas fa-paper-plane -ml-1"></i>
        </a>
      </div>
      <a href="products.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">
        <i class="fas fa-box-open text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Ombor</span>
      </a>
      <a href="payments.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">
        <i class="fas fa-credit-card text-2xl"></i>
        <span class="text-[11px] font-semibold tracking-wide">Kassa</span>
      </a>
    </div>
  </nav>`;

        if (oldNav.test(content)) {
            content = content.replace(oldNav, newNav);
            modified = true;
        }

        // Fix the active state for the current page
        if (modified) {
            if (filename === 'dashboard.html') {
                content = content.replace('<a href="dashboard.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">', '<a href="dashboard.html" class="flex flex-col items-center gap-1 text-accent w-12">');
            } else if (filename === 'debts.html') {
                content = content.replace('<a href="debts.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">', '<a href="debts.html" class="flex flex-col items-center gap-1 text-accent w-12">');
            } else if (filename === 'products.html') {
                content = content.replace('<a href="products.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">', '<a href="products.html" class="flex flex-col items-center gap-1 text-accent w-12">');
            } else if (filename === 'payments.html') {
                content = content.replace('<a href="payments.html" class="flex flex-col items-center gap-1 text-gray-300 hover:text-white transition-colors w-12">', '<a href="payments.html" class="flex flex-col items-center gap-1 text-accent w-12">');
            }

            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Updated navbar in ${filename}`);
        }
    }
});
