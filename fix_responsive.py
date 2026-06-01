import re

with open("src/app/bloodbank-panel/page.tsx", "r") as f:
    content = f.read()

# 1. Fix the top forms (e.g. Add Unit, Requests filters) which have `p-4 bg-gray-50 flex flex-wrap items-end gap-2`
content = re.sub(
    r'className="rounded-2xl border border-gray-100 p-4 bg-gray-50 flex flex-wrap items-end gap-2"',
    'className="rounded-2xl border border-gray-100 p-4 bg-gray-50 grid grid-cols-2 lg:flex lg:flex-wrap lg:items-end gap-3"',
    content
)

# 2. Fix the white filter boxes
content = re.sub(
    r'className="rounded-2xl border border-gray-100 p-4 bg-white flex flex-wrap items-end justify-end gap-2 mt-4"',
    'className="rounded-2xl border border-gray-100 p-4 bg-white grid grid-cols-2 lg:flex lg:flex-wrap lg:items-end lg:justify-end gap-3 mt-4"',
    content
)

content = re.sub(
    r'className="rounded-2xl border border-gray-100 p-4 bg-gray-50 flex flex-wrap items-end gap-2 mt-4"',
    'className="rounded-2xl border border-gray-100 p-4 bg-gray-50 grid grid-cols-2 lg:flex lg:flex-wrap lg:items-end gap-3 mt-4"',
    content
)

# 3. Remove rigid min-w-[...] from select and inputs in those forms, replacing with w-full sm:w-auto
content = re.sub(r'min-w-\[\d+px\]\s*', 'w-full sm:w-auto ', content)

# 4. Fix Unit and Donor inner cards flex direction
# Original: className="flex items-start justify-between gap-3 relative z-[1]"
content = re.sub(
    r'className="flex items-start justify-between gap-3 relative z-\[1\]"',
    'className="flex flex-col sm:flex-row items-start justify-between gap-4 relative z-[1]"',
    content
)

# Also fix regular donor cards
# Original: className="flex items-start justify-between gap-3"
content = re.sub(
    r'className="flex items-start justify-between gap-3"',
    'className="flex flex-col sm:flex-row items-start justify-between gap-3"',
    content
)

with open("src/app/bloodbank-panel/page.tsx", "w") as f:
    f.write(content)
