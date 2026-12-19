import json
import math
import os
from typing import List, Dict, Any, Optional

# Load the character database
DB_PATH = os.path.join(os.path.dirname(__file__), "database.json")

with open(DB_PATH, "r") as f:
    ALL_CHARACTERS = json.load(f)["characters"]

# Human-readable question text for each attribute
QUESTION_MAP = {
    "is_real":                  "Is this person/character real?",
    "is_human":                 "Is it a human?",
    "is_male":                  "Is it male?",
    "is_alive":                 "Is this person currently alive?",
    "is_fictional":             "Is this character fictional?",
    "is_from_book":             "Did this character originate from a book?",
    "is_from_movie":            "Is this character from a movie?",
    "is_from_tv":               "Is this character from a TV show?",
    "is_animal":                "Is it an animal?",
    "is_superhero":             "Is this character a superhero?",
    "is_villain":               "Is this character a villain?",
    "is_scientist":             "Is this person known as a scientist?",
    "is_detective":             "Is this character a detective?",
    "is_royalty":               "Is this character royalty?",
    "is_athlete":               "Is this person an athlete?",
    "is_musician":              "Is this person a musician?",
    "is_actor":                 "Is this person an actor?",
    "is_politician":            "Is this person a politician?",
    "is_american":              "Is this person/character American?",
    "is_british":               "Is this person/character British?",
    "wears_hat":                "Does this character wear a hat?",
    "has_superpower":           "Does this character have superpowers?",
    "uses_weapon":              "Does this character use a weapon?",
    "is_funny":                 "Is this character known for being funny?",
    "is_known_for_intelligence":"Is this character known for their intelligence?",
    "is_from_anime":            "Is this character from an anime?",
    "is_cartoon":               "Is this character a cartoon?",
    "is_historical":            "Is this a historical figure?",
    "has_sidekick":             "Does this character have a sidekick?",
    "is_based_on_real_person":  "Is this character based on a real person?",
        "is_from_videogame":          "Is this character from a video game?",
    "is_youtuber":                "Is this person a YouTuber?",
    "has_two_legs":               "Does this character walk on two legs?",
    "is_related_to_sports":       "Is this character related to sports?",
    "wears_glasses":              "Does this character wear glasses?",
    "has_special_outfit":         "Does this character have a distinctive outfit?",
    "is_good":                    "Is this character good (a hero or protagonist)?",
    "is_adult":                   "Is this character an adult?",
    "does_fight":                 "Does this character fight?",
    "is_bald":                    "Is this character bald?",
    "has_long_hair":              "Does this character have long hair?",
    "is_associated_with_magic":   "Is this character associated with magic?",
    "is_associated_with_technology": "Is this character associated with technology?",
    "is_associated_with_science": "Is this character associated with science?",
    "is_asian":                   "Is this person/character Asian?",
    "is_european":                "Is this person/character European?",
    "is_from_dc":                 "Is this character from DC Comics?",
    "is_from_marvel":             "Is this character from Marvel?",
    "is_from_disney":             "Is this character from Disney?",
    "is_from_star_wars":          "Is this character from Star Wars?",
    "is_fictional_animal":        "Is this a fictional animal or creature?",
}


def entropy(candidates: List[Dict]) -> float:
    """Calculate entropy of the current candidate set."""
    n = len(candidates)
    if n <= 1:
        return 0.0
    return math.log2(n)


def information_gain(candidates: List[Dict], attribute: str) -> float:
    """
    Calculate information gain for a given attribute.
    Best question is the one closest to splitting candidates 50/50.
    """
    n = len(candidates)
    if n == 0:
        return 0.0

    yes_count = sum(1 for c in candidates if c["attributes"].get(attribute, False))
    no_count = n - yes_count

    # Avoid log(0)
    if yes_count == 0 or no_count == 0:
        return 0.0

    # Entropy after split
    p_yes = yes_count / n
    p_no = no_count / n
    entropy_after = -(p_yes * math.log2(p_yes) + p_no * math.log2(p_no))

    return entropy_after  # Higher = better split


def get_best_question(
    candidates: List[Dict],
    asked: List[str]
) -> Optional[str]:
    """Pick the attribute whose question best splits remaining candidates."""
    best_attr = None
    best_gain = -1.0

    for attr in QUESTION_MAP:
        if attr in asked:
            continue
        gain = information_gain(candidates, attr)
        if gain > best_gain:
            best_gain = gain
            best_attr = attr

    return best_attr


def filter_candidates(
    candidates: List[Dict],
    attribute: str,
    answer: bool
) -> List[Dict]:
    """Filter candidates based on yes/no answer."""
    return [
        c for c in candidates
        if c["attributes"].get(attribute, False) == answer
    ]


def get_question_text(attribute: str) -> str:
    """Get human-readable question for an attribute."""
    return QUESTION_MAP.get(attribute, f"Is it related to {attribute}?")


def start_game() -> Dict[str, Any]:
    """Initialize a new game state."""
    return {
        "candidates": [c["name"] for c in ALL_CHARACTERS],
        "asked": [],
        "answers": {}
    }


def next_step(
    candidates_names: List[str],
    asked: List[str],
    answers: Dict[str, bool]
) -> Dict[str, Any]:
    candidates = [c for c in ALL_CHARACTERS if c["name"] in candidates_names]
    MIN_QUESTIONS = 20

    if len(candidates) == 0:
        return {"type": "give_up"}

    # Don't guess until we've asked at least MIN_QUESTIONS
    if len(candidates) == 1 and len(asked) >= MIN_QUESTIONS:
        return {"type": "guess", "character": candidates[0]["name"]}

    best_attr = get_best_question(candidates, asked)

    # If no useful question left, only guess if we've asked enough
    if best_attr is None or information_gain(candidates, best_attr) == 0.0:
        if len(asked) >= MIN_QUESTIONS:
            return {"type": "guess", "character": candidates[0]["name"]}
        # Ask a random unasked question to stall until minimum reached
        for attr in QUESTION_MAP:
            if attr not in asked:
                return {"type": "question", "attribute": attr, "question": get_question_text(attr)}
        return {"type": "guess", "character": candidates[0]["name"]}

    return {"type": "question", "attribute": best_attr, "question": get_question_text(best_attr)}

def apply_answer(
    candidates_names: List[str],
    attribute: str,
    answer: bool
) -> List[str]:
    """Apply an answer and return filtered candidate names."""
    candidates = [c for c in ALL_CHARACTERS if c["name"] in candidates_names]
    filtered = filter_candidates(candidates, attribute, answer)
    return [c["name"] for c in filtered]


# ---- skip questions that earlier answers already settle ----
def _yn(v):
    s = str(v).strip().lower()
    if s in ("yes", "true", "y", "probably", "1"):
        return True
    if s in ("no", "false", "n", "probably_not", "probably not", "0"):
        return False
    return None

_FICTION_ONLY = {"is_from_book", "is_from_movie", "is_from_tv", "is_from_anime", "is_cartoon",
    "is_superhero", "is_villain", "is_from_videogame", "is_from_dc", "is_from_marvel",
    "is_from_disney", "is_from_star_wars", "has_superpower", "is_associated_with_magic",
    "is_fictional_animal", "has_sidekick", "is_fictional"}
_REAL_ONLY = {"is_youtuber", "is_historical", "is_politician", "is_based_on_real_person"}
_NOT_FOR_ANIMALS = {"is_politician", "is_scientist", "is_detective", "is_athlete", "is_musician",
    "is_actor", "is_youtuber", "is_british", "is_american", "is_asian", "is_european",
    "is_related_to_sports", "is_royalty", "wears_hat"}
_ANIME_SKIP = {"is_american", "is_british", "is_european", "is_from_dc", "is_from_marvel",
    "is_from_disney", "is_from_star_wars", "is_real"}

def _irrelevant(answers):
    a = {}
    if isinstance(answers, dict):
        a = {k: _yn(v) for k, v in answers.items()}
    skip = set()
    if a.get("is_real") is True:
        skip |= _FICTION_ONLY
    if a.get("is_real") is False or a.get("is_fictional") is True:
        skip |= _REAL_ONLY | {"is_real"}
    if a.get("is_human") is True:
        skip |= {"is_animal", "is_fictional_animal"}
    if a.get("is_animal") is True or a.get("is_human") is False:
        skip |= _NOT_FOR_ANIMALS
    if a.get("is_from_anime") is True:
        skip |= _ANIME_SKIP
    return skip


def next_step(candidates_names, asked, answers):
    candidates = [c for c in ALL_CHARACTERS if c["name"] in candidates_names]
    MIN_QUESTIONS = 20
    if len(candidates) == 0:
        return {"type": "give_up"}
    skip = _irrelevant(answers)
    asked_ext = list(asked) + [q for q in QUESTION_MAP if q in skip and q not in asked]
    if len(candidates) == 1 and len(asked) >= MIN_QUESTIONS:
        return {"type": "guess", "character": candidates[0]["name"]}
    best = get_best_question(candidates, asked_ext)
    if best is None or information_gain(candidates, best) == 0.0:
        if len(asked) >= MIN_QUESTIONS or len(candidates) == 1:
            return {"type": "guess", "character": candidates[0]["name"]}
        for attr in QUESTION_MAP:
            if attr not in asked_ext:
                return {"type": "question", "attribute": attr, "question": get_question_text(attr)}
        return {"type": "guess", "character": candidates[0]["name"]}
    return {"type": "question", "attribute": best, "question": get_question_text(best)}


# ---- tolerant scoring: rank characters by contradictions instead of hard-eliminating ----
def _yn(v):
    s = str(v).strip().lower()
    if s in ("yes", "true", "y", "probably", "1"):
        return True
    if s in ("no", "false", "n", "probably_not", "probably not", "0"):
        return False
    return None

def _scores(answers):
    parsed = {}
    if isinstance(answers, dict):
        for k, v in answers.items():
            p = _yn(v)
            if p is not None:
                parsed[k] = p
    scored = []
    for c in ALL_CHARACTERS:
        miss = sum(1 for k, v in parsed.items() if bool(c["attributes"].get(k, False)) != v)
        scored.append((miss, c["name"]))
    scored.sort()
    return scored

def smart_filter(attribute, answer, answers):
    scored = _scores({**answers, attribute: answer})
    best = scored[0][0]
    return [name for miss, name in scored if miss <= best + 1]


def next_step(candidates_names, asked, answers):
    MIN_QUESTIONS = 20
    scored = _scores(answers)
    top_miss, top_name = scored[0]
    second_miss = scored[1][0] if len(scored) > 1 else top_miss + 5
    pool = [n for m, n in scored if m <= top_miss + 1]
    candidates = [c for c in ALL_CHARACTERS if c["name"] in pool]
    skip = _irrelevant(answers) if "_irrelevant" in globals() else set()
    asked_ext = list(asked) + [q for q in QUESTION_MAP if q in skip and q not in asked]

    if len(asked) >= MIN_QUESTIONS and (len(pool) == 1 or second_miss - top_miss >= 3 or len(asked) >= 70):
        return {"type": "guess", "character": top_name}

    best = get_best_question(candidates, asked_ext) if candidates else None
    if best is None or information_gain(candidates, best) == 0.0:
        if len(asked) >= MIN_QUESTIONS:
            return {"type": "guess", "character": top_name}
        for attr in QUESTION_MAP:
            if attr not in asked_ext:
                return {"type": "question", "attribute": attr, "question": get_question_text(attr)}
        return {"type": "guess", "character": top_name}
    return {"type": "question", "attribute": best, "question": get_question_text(best)}


# ---- franchise questions: "Is your character from Harry Potter?" ----
FRANCHISE_QUESTIONS = {
    "is_from_harry_potter": "Is your character from the Harry Potter / Wizarding World universe?",
    "is_from_lord_of_the_rings": "Is your character from Lord of the Rings or The Hobbit?",
    "is_from_game_of_thrones": "Is your character from Game of Thrones?",
    "is_from_naruto": "Is your character from Naruto?",
    "is_from_dragon_ball": "Is your character from Dragon Ball?",
    "is_from_attack_on_titan": "Is your character from Attack on Titan?",
    "is_from_my_hero_academia": "Is your character from My Hero Academia?",
    "is_from_death_note": "Is your character from Death Note?",
    "is_from_the_simpsons": "Is your character from The Simpsons?",
    "is_from_breaking_bad": "Is your character from Breaking Bad?",
    "is_from_toy_story": "Is your character from Toy Story?",
}

_base_next_step = next_step

def next_step(candidates_names, asked, answers):
    if len(asked) < 25 and isinstance(answers, dict):
        already_yes = any(_yn(answers.get(a)) is True for a in FRANCHISE_QUESTIONS)
        said_real = _yn(answers.get("is_real")) is True
        if len(asked) >= 3 and not already_yes and not said_real:
            scored = _scores(answers)
            pool_names = {n for m, n in scored if m <= scored[0][0] + 1}
            pool = [c for c in ALL_CHARACTERS if c["name"] in pool_names]
            best_attr, best_count = None, 0
            for attr in FRANCHISE_QUESTIONS:
                if attr in asked:
                    continue
                cnt = sum(1 for c in pool if c["attributes"].get(attr))
                if 3 <= cnt < len(pool) and cnt > best_count:
                    best_attr, best_count = attr, cnt
            if best_attr:
                return {"type": "question", "attribute": best_attr,
                        "question": FRANCHISE_QUESTIONS[best_attr]}
    return _base_next_step(candidates_names, asked, answers)


# ---- mood: how close is the engine to an answer? ----
def compute_mood(answers, asked):
    scored = _scores(answers)
    q = len(asked)
    if q < 4 or not scored:
        return "neutral"
    top = scored[0][0]
    second = scored[1][0] if len(scored) > 1 else top + 5
    pool = sum(1 for m, _ in scored if m <= top + 1)
    if top >= 3 and q >= 35:
        return "angry"      # nothing fits, getting furious
    if top >= 2 or (q >= 25 and pool > 10):
        return "confused"   # contradictions or no progress
    if top == 1:
        return "worried"
    if pool <= 3 or second - top >= 3:
        return "confident"  # can reach a guess: whistling
    return "thinking"


# ---- graded answers: yes 1.0 / probably .75 / probably not .25 / no 0 / don't know ignored ----
def _val(v):
    if isinstance(v, bool):
        return 1.0 if v else 0.0
    s = str(v).strip().lower().replace("'", "").replace("_", " ")
    return {"yes": 1.0, "true": 1.0, "y": 1.0, "1": 1.0, "probably": 0.75,
            "probably not": 0.25, "no": 0.0, "false": 0.0, "n": 0.0, "0": 0.0}.get(s)

def _scores_base(answers):
    parsed = {}
    if isinstance(answers, dict):
        for k, v in answers.items():
            x = _val(v)
            if x is not None:
                parsed[k] = x
    scored = []
    for c in ALL_CHARACTERS:
        miss = sum(abs((1.0 if c["attributes"].get(k, False) else 0.0) - x) for k, x in parsed.items())
        scored.append((round(miss, 2), c["name"]))
    scored.sort()
    return scored

def question_for(attr):
    return FRANCHISE_QUESTIONS.get(attr) or get_question_text(attr)

def learn_character(name, answers):
    import json, os
    path = os.path.join(os.path.dirname(__file__), "database.json")
    d = json.load(open(path))
    keys = list(d["characters"][0]["attributes"].keys())
    attrs = {k: False for k in keys}
    known = {}
    for k, v in answers.items():
        x = _val(v)
        if k in attrs and x is not None:
            known[k] = x >= 0.5
    attrs.update(known)
    existing = next((c for c in d["characters"] if c["name"].lower() == name.lower()), None)
    if existing:
        existing["attributes"].update(known)
    else:
        d["characters"].append({"name": name, "image": "", "description": "Added by a player.", "attributes": attrs})
    json.dump(d, open(path, "w"), indent=2)
    ALL_CHARACTERS.clear()
    ALL_CHARACTERS.extend(d["characters"])


# ---- final scoring: graded answers + never re-guess a rejected character ----
def _scores(answers):
    rej = set(answers.get("__rejected__", [])) if isinstance(answers, dict) else set()
    scored = _scores_base(answers)
    return [(m, n) for m, n in scored if n not in rej] or scored