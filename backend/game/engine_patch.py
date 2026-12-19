with open('/workspaces/Brainwave/backend/game/engine.py', 'r') as f:
    content = f.read()

old = '''    # If only one candidate left → guess
    if len(candidates) == 1:
        return {
            "type": "guess",
            "character": candidates[0]["name"]
        }

    # If no candidates left → give up
    if len(candidates) == 0:
        return {"type": "give_up"}

    # If confidence is high enough (top candidate has >80% match) → guess
    best_attr = get_best_question(candidates, asked)

    # No more questions to ask → guess the most likely
    if best_attr is None:
        return {
            "type": "guess",
            "character": candidates[0]["name"]
        }

    return {
        "type": "question",
        "attribute": best_attr,
        "question": get_question_text(best_attr)
    }'''

new = '''    if len(candidates) == 0:
        return {"type": "give_up"}

    if len(candidates) == 1 and len(asked) >= 10:
        return {"type": "guess", "character": candidates[0]["name"]}

    best_attr = get_best_question(candidates, asked)

    if best_attr is None or information_gain(candidates, best_attr) == 0.0:
        if len(asked) >= 10:
            return {"type": "guess", "character": candidates[0]["name"]}
        remaining = [a for a in QUESTION_MAP if a not in asked]
        if remaining:
            return {"type": "question", "attribute": remaining[0], "question": get_question_text(remaining[0])}
        return {"type": "guess", "character": candidates[0]["name"]}

    if len(candidates) <= 2 and len(asked) < 15:
        return {"type": "question", "attribute": best_attr, "question": get_question_text(best_attr)}

    return {
        "type": "question",
        "attribute": best_attr,
        "question": get_question_text(best_attr)
    }'''

if old in content:
    content = content.replace(old, new)
    with open('/workspaces/Brainwave/backend/game/engine.py', 'w') as f:
        f.write(content)
    print("SUCCESS")
else:
    print("NOT FOUND - already patched or different content")
