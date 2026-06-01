import re

with open("src/app/bloodbank-panel/page.tsx", "r") as f:
    content = f.read()

# 1. Fix the double-padding containers (the "box inside a box" issue)
content = re.sub(
    r'className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6"',
    'className="w-full animate-in fade-in duration-500"',
    content
)
content = re.sub(
    r'className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-10"',
    'className="w-full space-y-10 animate-in fade-in duration-500"',
    content
)

with open("src/app/bloodbank-panel/page.tsx", "w") as f:
    f.write(content)

