"""Render the small LaTeX subset used in the local curriculum to native MathML."""
import re
from html import escape

SYMBOLS = {
    "phi": "φ", "rho": "ρ", "sigma": "σ", "mu": "μ", "Delta": "Δ", "theta": "θ",
    "times": "×", "cdot": "·", "approx": "≈", "Omega": "Ω", "%": "%",
    "cos": "cos",
}
TOKEN = re.compile(r"\\[A-Za-z]+|\\.|[0-9]+(?:\.[0-9]+)?|[^\s]")


def render_latex(source):
    tokens = TOKEN.findall(source)
    position = 0

    def atom():
        nonlocal position
        if position >= len(tokens):
            raise ValueError(f"Missing LaTeX operand in {source}")
        token = tokens[position]
        position += 1
        if token == "{":
            return row(grouped=True)
        if token == r"\frac":
            return f"<mfrac>{atom()}{atom()}</mfrac>"
        if token == r"\sqrt":
            return f"<msqrt>{atom()}</msqrt>"
        if token == r"\cos":
            return "<mi mathvariant=\"normal\">cos</mi>"
        if token in {"_", "^", "}"}:
            raise ValueError(f"Unexpected {token} in {source}")
        if token.startswith("\\"):
            command = token[1:]
            if command not in SYMBOLS:
                raise ValueError(f"Unsupported LaTeX command {token}")
            token = SYMBOLS[command]
        tag = "mn" if token[0].isdigit() else "mi" if token.isalpha() else "mo"
        return f"<{tag}>{escape('−' if token == '-' else token)}</{tag}>"

    def row(grouped=False):
        nonlocal position
        parts = []
        while position < len(tokens) and tokens[position] != "}":
            base = atom()
            scripts = {}
            while position < len(tokens) and tokens[position] in {"_", "^"}:
                marker = tokens[position]
                position += 1
                if marker in scripts:
                    raise ValueError(f"Duplicate script in {source}")
                scripts[marker] = atom()
            if len(scripts) == 2:
                base = f"<msubsup>{base}{scripts['_']}{scripts['^']}</msubsup>"
            elif scripts:
                marker, script = next(iter(scripts.items()))
                tag = "msub" if marker == "_" else "msup"
                base = f"<{tag}>{base}{script}</{tag}>"
            parts.append(base)
        if grouped:
            if position >= len(tokens):
                raise ValueError(f"Unclosed group in {source}")
            position += 1
        return "<mrow>" + "".join(parts) + "</mrow>"

    markup = row()
    if position != len(tokens) or not tokens:
        raise ValueError(f"Invalid LaTeX expression {source}")
    return ('<math xmlns="http://www.w3.org/1998/Math/MathML"><semantics>'
            f'{markup}<annotation encoding="application/x-tex">{escape(source)}</annotation>'
            '</semantics></math>')

