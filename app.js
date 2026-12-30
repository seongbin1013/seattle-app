// 여행지 목록. 아직 저장하지 않으므로 새로고침하면 처음 상태로 돌아간다.
let places = [
  { id: 1, emoji: "🗼", name: "스페이스 니들", desc: "시애틀을 대표하는 전망대. 도시와 바다가 한눈에 보입니다.", time: "해 질 무렵" },
  { id: 2, emoji: "🐟", name: "파이크 플레이스 마켓", desc: "해산물과 꽃, 먹거리가 가득한 오래된 시장입니다.", time: "덜 붐비는 평일 오전" },
  { id: 3, emoji: "🌇", name: "케리 파크", desc: "스페이스 니들과 시내를 함께 담을 수 있는 작은 언덕 공원입니다.", time: "맑은 날 해 질 무렵" },
  { id: 4, emoji: "🌺", name: "치훌리 가든 앤 글라스", desc: "유리 공예가 데일 치훌리의 작품을 실내와 정원에서 만납니다.", time: "정원이 밝게 보이는 낮" },
  { id: 5, emoji: "🎡", name: "시애틀 대관람차", desc: "바닷가 부두에서 엘리엇 만을 내려다보는 관람차입니다.", time: "불이 켜지는 저녁" },
  { id: 6, emoji: "🌳", name: "가스 웍스 파크", desc: "옛 가스 공장 시설이 남아 있는 호숫가 공원입니다.", time: "맑은 날 오후" }
];
let nextId = 7;
let editingId = null;

const list = document.getElementById("place-list");
const emptyText = document.getElementById("empty");
const addForm = document.getElementById("add-form");
const addName = document.getElementById("add-name");
const addDesc = document.getElementById("add-desc");
const addError = document.getElementById("add-error");
const NAME_MESSAGE = "여행지 이름을 입력해 주세요.";

// 태그를 만든다. 글은 textContent로 넣어 입력한 내용이 코드로 실행되지 않게 한다.
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function makeButton(text, label, onClick) {
  const button = make("button", "", text);
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

// 보기: 평소의 카드
function viewCard(place) {
  const card = make("li", "card");
  const emoji = make("div", "emoji", place.emoji);
  emoji.setAttribute("aria-hidden", "true");
  card.append(emoji, make("h3", "", place.name));
  if (place.desc) card.append(make("p", "", place.desc));
  if (place.time) card.append(make("p", "time", "가기 좋은 시간: " + place.time));

  const actions = make("div", "actions");
  actions.append(
    makeButton("수정", place.name + " 수정", () => {
      editingId = place.id;
      render();
      document.getElementById("edit-name").focus();
    }),
    makeButton("삭제", place.name + " 삭제", () => {
      places = places.filter((p) => p.id !== place.id);
      render();
    })
  );
  card.append(actions);
  return card;
}

// 수정: 입력칸이 있는 카드
function editCard(place) {
  const card = make("li", "card");
  const form = make("form");
  form.noValidate = true;

  const nameLabel = make("label", "", "여행지 이름");
  nameLabel.htmlFor = "edit-name";
  const nameInput = make("input");
  nameInput.id = "edit-name";
  nameInput.maxLength = 40;
  nameInput.value = place.name;

  const error = make("p", "error");
  error.setAttribute("role", "alert");

  const descLabel = make("label", "", "소개");
  descLabel.htmlFor = "edit-desc";
  const descInput = make("input");
  descInput.id = "edit-desc";
  descInput.maxLength = 120;
  descInput.value = place.desc;

  const actions = make("div", "actions");
  const save = make("button", "", "저장");
  save.type = "submit";
  actions.append(save, makeButton("취소", "수정 취소", () => {
    editingId = null;
    render();
  }));

  form.append(nameLabel, nameInput, error, descLabel, descInput, actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      error.textContent = NAME_MESSAGE;
      nameInput.focus();
      return;
    }
    place.name = name;
    place.desc = descInput.value.trim();
    editingId = null;
    render();
  });
  card.append(form);
  return card;
}

function render() {
  list.replaceChildren(...places.map((p) => (p.id === editingId ? editCard(p) : viewCard(p))));
  emptyText.hidden = places.length > 0;
}

// 추가
addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = addName.value.trim();
  if (!name) {
    addError.textContent = NAME_MESSAGE;
    addName.focus();
    return;
  }
  places.push({ id: nextId++, emoji: "📍", name, desc: addDesc.value.trim(), time: "" });
  addError.textContent = "";
  addForm.reset();
  render();
  addName.focus();
});

render();
