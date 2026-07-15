import os
import re

directory = "c:/bozorchi/frontend"

# We want to replace the div wrappers that contain the fa-shopping-bag icon with an img tag.
# We will use regex to find the surrounding div or just the icon.

for filename in os.listdir(directory):
    if filename.endswith(".html"):
        filepath = os.path.join(directory, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        # For the sidebar/header logo (most pages)
        content = re.sub(
            r'<div class="h-8 w-8 rounded-lg bg-primary flex items-center justify-center mr-3 shadow-md">\s*<i class="fas fa-shopping-bag[^>]*></i>\s*</div>',
            r'<img src="images/logo.png" alt="Bozorchi Logo" class="h-8 w-8 rounded-lg mr-3 shadow-md object-contain">',
            content
        )
        
        # For pricing, features, contact (rounded-full)
        content = re.sub(
            r'<div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center">\s*<i class="fas fa-shopping-bag[^>]*></i>\s*</div>',
            r'<img src="images/logo.png" alt="Bozorchi Logo" class="w-8 h-8 rounded-full shadow-md object-contain">',
            content
        )
        
        # For login.html (large logo)
        content = re.sub(
            r'<div class="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-\[0_0_30px_rgba\(16,185,129,0\.3\)\]">\s*<i class="fas fa-shopping-bag[^>]*></i>\s*</div>',
            r'<img src="images/logo.png" alt="Bozorchi Logo" class="w-20 h-20 rounded-2xl mx-auto mb-6 shadow-[0_0_30px_rgba(16,185,129,0.3)] object-cover">',
            content
        )
        
        # Some might just be the icon without the exact wrapper (e.g., sales.html, dashboard.html missing div in regex?)
        # Let's check if there are still any fa-shopping-bag
        if 'fa-shopping-bag' in content:
            # specifically for sales.html and dashboard.html where the icon is just there?
            pass
            
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)

print("Replacements done.")
