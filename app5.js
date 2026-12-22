"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];

let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156,distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];


let wishlist = [
  { id:1, name:"パソコン", price:150000, priority:5, memo:"今のパソコンが遅い" },
  { id:2, name:"スイッチ２", price:59980, priority:3, memo:"友達と遊びたい" },
];
let wishlistNextId = 3; // 初期データのidの最大値＋1

let menu = [
  { id:1, cafeteria:"第1食堂", name:"カルボナーラ", price:350, taste:5, comment:"うますぎる" },
  { id:2, cafeteria:"第1食堂", name:"醤油ラーメン", price:400, taste:3, comment:"" },
  { id:3, cafeteria:"第2食堂", name:"キーマカレー", price:500, taste:5, comment:"一番好き" },
];
let menuNextId = 4; // 初期データのidの最大値＋1

let courses = [
  { id:1, name:"Webプログラミング", teacher:"須田先生", day:"金", period:3, credit:2, room:"101教室" },
  { id:2, name:"微分積分", teacher:"東條先生", day:"木", period:1, credit:2, room:"202教室" },
  { id:3, name:"英語", teacher:"橋本先生", day:"月", period:2, credit:1, room:"303教室" },
];
let coursesNextId = 4; // 初期データのidの最大値＋1

let assignments = [
  { id:1, course_id:1, title:"レポート（仕様書とプログラム）", deadline:"2026-12-26", submitted:false },
  { id:2, course_id:2, title:"演習問題3", deadline:"2026-12-21", submitted:true },
];
let assignmentsNextId = 3; // 初期データのidの最大値＋1

// 添字が「0以上・配列の長さ未満の整数」かを調べる
function isValidIndex( str, array ) {
  if( !/^[0-9]+$/.test( str ) ) return false;
  return Number( str ) < array.length;
}

// 数値の項目を変換する．空・数値でない・範囲外・整数でない場合は null を返す
function toNumber( str, min, max ) {
  if( str === undefined || str === "" ) return null;
  const n = Number( str );
  if( isNaN( n ) ) return null;
  if( min !== undefined && n < min ) return null;
  if( max !== undefined && n > max ) return null;
  return n;
}

const DAYS = ["月", "火", "水", "木", "金"];

// 締切が YYYY-MM-DD の形かを調べる
function isValidDate( str ) {
  return typeof str === "string" && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test( str );
}

// id が一致する科目の添字を返す．見つからなければ -1
function findCourseIndex( courseId ) {
  for( let i = 0; i < courses.length; i++ ) {
    if( courses[ i ].id === courseId ) {
      return i;
    }
  }
  return -1;
}

function notFound( res ) {
  res.status(404).send("<p>データが見つかりません．ブラウザの戻るボタンで戻ってください．</p>");
}

function badInput( res ) {
  res.status(400).send("<p>入力が正しくありません．ブラウザの戻るボタンで戻ってください．</p>");
}


app.get("/keiyo", (req, res) => {
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  //res.redirect('/public/keiyo_add.html');
  res.render('db2',{data:station});
});

// 一覧
app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', {data: station2} );
});

// Create
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// Read
app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_detail', {id: number, data: detail} );
});

// Delete
app.get("/keiyo2/delete/:number", (req, res) => {
  // 本来は削除の確認ページを表示する
  // 本来は削除する番号が存在するか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  const number = Number( req.params.number );
  // 整数でない・範囲外の番号は削除しない（"abc"だとspliceが0番目を消してしまうため）
  if( !Number.isInteger( number ) || number < 0 || number >= station2.length ) {
    res.status(404).send('指定された駅は存在しません');
    return;
  }
  station2.splice( number, 1 );
  res.redirect('/keiyo2' );
});

// Create
app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る

  let maxId = 0;                 
for( const s of station2 )
   {   
    if( s.id > maxId ) 
    {         
      maxId = s.id;                    
    }
  }
const id = maxId + 1;    

  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = req.body.passengers;
  const distance = req.body.distance;
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  console.log( station2 );
  res.redirect('/keiyo2');
});

// Edit
app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_edit', {id: number, data: detail} );
});

// Update
app.post("/keiyo2/update/:number", (req, res) => {
  // 本来は変更する番号が存在するか，各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2[req.params.number].code = req.body.code;
  station2[req.params.number].name = req.body.name;
  station2[req.params.number].change = req.body.change;
  station2[req.params.number].passengers = req.body.passengers;
  station2[req.params.number].distance = req.body.distance;
  console.log( station2 );
  res.redirect('/keiyo2' );
});

app.get("/wishlist", (req, res) => {
  res.render('wishlist', {data: wishlist} );
});

// Create（/wishlist/:number より前に書く）
app.get("/wishlist/create", (req, res) => {
  res.redirect('/public/wishlist_new.html');
});

// Read
app.get("/wishlist/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, wishlist ) ) return notFound( res );
  const detail = wishlist[ number ];
  res.render('wishlist_detail', {id: number, data: detail} );
});

// Create
app.post("/wishlist", (req, res) => {
  const name = req.body.name;
  const price = toNumber( req.body.price );
  const priority = toNumber( req.body.priority, 1, 5 );
  if( !name || price === null || priority === null ) return badInput( res );
  wishlist.push( { id: wishlistNextId, name: name, price: price, priority: priority, memo: req.body.memo } );
  wishlistNextId += 1;
  res.redirect('/wishlist');
});

// Edit
app.get("/wishlist/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, wishlist ) ) return notFound( res );
  res.render('wishlist_edit', {id: number, data: wishlist[ number ]} );
});

// Update
app.post("/wishlist/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, wishlist ) ) return notFound( res );
  const name = req.body.name;
  const price = toNumber( req.body.price );
  const priority = toNumber( req.body.priority, 1, 5 );
  if( !name || price === null || priority === null ) return badInput( res );
  wishlist[ number ].name = name;
  wishlist[ number ].price = price;
  wishlist[ number ].priority = priority;
  wishlist[ number ].memo = req.body.memo;
  res.redirect('/wishlist');
});

// Delete（確認画面）
app.get("/wishlist/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, wishlist ) ) return notFound( res );
  res.render('wishlist_delete', {id: number, data: wishlist[ number ]} );
});

// Delete（実際の削除）
app.post("/wishlist/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, wishlist ) ) return notFound( res );
  wishlist.splice( Number( number ), 1 );
  res.redirect('/wishlist');
});

// ===== 食堂メニュー =====
app.get("/menu", (req, res) => {
  res.render('menu', {data: menu} );
});

// Create（/menu/:number より前に書く）
app.get("/menu/create", (req, res) => {
  res.redirect('/public/menu_new.html');
});

// Read
app.get("/menu/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, menu ) ) return notFound( res );
  res.render('menu_detail', {id: number, data: menu[ number ]} );
});

// Create
app.post("/menu", (req, res) => {
  const cafeteria = req.body.cafeteria;
  const name = req.body.name;
  const price = toNumber( req.body.price );
  const taste = toNumber( req.body.taste, 1, 5 );
  if( !cafeteria || !name || price === null || taste === null ) return badInput( res );
  menu.push( { id: menuNextId, cafeteria: cafeteria, name: name, price: price, taste: taste, comment: req.body.comment } );
  menuNextId += 1;
  res.redirect('/menu');
});

// Edit
app.get("/menu/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, menu ) ) return notFound( res );
  res.render('menu_edit', {id: number, data: menu[ number ]} );
});

// Update
app.post("/menu/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, menu ) ) return notFound( res );
  const cafeteria = req.body.cafeteria;
  const name = req.body.name;
  const price = toNumber( req.body.price );
  const taste = toNumber( req.body.taste, 1, 5 );
  if( !cafeteria || !name || price === null || taste === null ) return badInput( res );
  menu[ number ].cafeteria = cafeteria;
  menu[ number ].name = name;
  menu[ number ].price = price;
  menu[ number ].taste = taste;
  menu[ number ].comment = req.body.comment;
  res.redirect('/menu');
});

// Delete（確認画面）
app.get("/menu/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, menu ) ) return notFound( res );
  res.render('menu_delete', {id: number, data: menu[ number ]} );
});

// Delete（実際の削除）
app.post("/menu/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, menu ) ) return notFound( res );
  menu.splice( Number( number ), 1 );
  res.redirect('/menu');
});

// ===== 授業科目管理（科目） =====
app.get("/courses", (req, res) => {
  res.render('courses', {data: courses} );
});

// Create（/courses/:number より前に書く）
app.get("/courses/create", (req, res) => {
  res.redirect('/public/courses_new.html');
});

// Read（科目の詳細と，その科目の課題の一覧）
app.get("/courses/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, courses ) ) return notFound( res );
  const course = courses[ number ];
  // 課題の添字（number）も一緒に渡す
  const list = [];
  for( let i = 0; i < assignments.length; i++ ) {
    if( assignments[ i ].course_id === course.id ) {
      list.push( { number: i, data: assignments[ i ] } );
    }
  }
  res.render('courses_detail', {id: number, data: course, assignments: list} );
});

// 科目のリクエストボディを調べて，正しければ科目のデータを返す．正しくなければ null
function readCourse( body ) {
  const period = toNumber( body.period, 1, 10 );
  const credit = toNumber( body.credit, 0 );
  let dayOk = false;
  for( let i =0; i < DAYS.length; i++){
    if(DAYS[i] === body.day){
      dayOk = true;
    }
  }
  if( !body.name || !dayOk || period === null || credit === null) return null;
  return { name: body.name, teacher: body.teacher, day: body.day, period: period, credit: credit, room: body.room };
}

// Create
app.post("/courses", (req, res) => {
  const c = readCourse( req.body );
  if( c === null ) return badInput( res );
  courses.push( { id: coursesNextId, name: c.name, teacher: c.teacher, day: c.day, period: c.period, credit: c.credit, room: c.room } );
  coursesNextId += 1;
  res.redirect('/courses');
});

// Edit
app.get("/courses/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, courses ) ) return notFound( res );
  res.render('courses_edit', {id: number, data: courses[ number ], days: DAYS} );
});

// Update
app.post("/courses/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, courses ) ) return notFound( res );
  const c = readCourse( req.body );
  if( c === null ) return badInput( res );
  courses[ number ].name = c.name;
  courses[ number ].teacher = c.teacher;
  courses[ number ].day = c.day;
  courses[ number ].period = c.period;
  courses[ number ].credit = c.credit;
  courses[ number ].room = c.room;
  res.redirect('/courses');
});

// Delete（確認画面）
app.get("/courses/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, courses ) ) return notFound( res );
  const course = courses[ number ];
  let count = 0;
  for(let i = 0; i < assignments.length; i++){
    if(assignments[i].course_id === course.id){
      count += 1;
    }
  }
  res.render('courses_delete', {id: number, data: course, count: count} );
});

// Delete（実際の削除．その科目の課題も一緒に削除する）
app.post("/courses/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, courses ) ) return notFound( res );
  const courseId = courses[ number ].id;
  const rest = [];
  for( let i = 0; i < assignments.length; i++ ) {
    if( assignments[ i ].course_id !== courseId ) {
      rest.push( assignments[ i ] );
    }
  }
  assignments = rest;
  courses.splice( Number( number ), 1 );
  res.redirect('/courses');
});

// ===== 授業科目管理（課題） =====
app.get("/assignments", (req, res) => {
  // 一覧に科目名を出すため，科目名を付けて渡す
    const list = [];
  for( let i = 0; i < assignments.length; i++ ) {
    const ci = findCourseIndex( assignments[ i ].course_id );
    let courseName = "";
    if( ci !== -1 ) {
      courseName = courses[ ci ].name;
    }
    list.push( { data: assignments[ i ], courseName: courseName } );
  }
  res.render('assignments', {data: list} );
});

// Create（科目の詳細ページから ?course_id=科目のid を付けて来る）
app.get("/assignments/create", (req, res) => {
  const ci = findCourseIndex( toNumber( req.query.course_id ) );
  if( ci === -1 ) return notFound( res );
  res.render('assignments_new', {course: courses[ ci ]} );
});

// Read
app.get("/assignments/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, assignments ) ) return notFound( res );
  const a = assignments[ number ];
  const ci = findCourseIndex( a.course_id );
  res.render('assignments_detail', {id: number, data: a, course: courses[ ci ], courseNumber: ci} );
});

// 課題のリクエストボディを調べて，正しければ課題のデータを返す．正しくなければ null
function readAssignment( body ) {
  const courseId = toNumber( body.course_id );
  if( findCourseIndex( courseId ) === -1 || !body.title || !isValidDate( body.deadline ) ) return null;
  // チェックボックスは，チェックがないと値が送られない
  return { course_id: courseId, title: body.title, deadline: body.deadline, submitted: body.submitted === "on" };
}

// Create
app.post("/assignments", (req, res) => {
  const a = readAssignment( req.body );
  if( a === null ) return badInput( res );
  assignments.push( { id: assignmentsNextId, course_id: a.course_id, title: a.title, deadline: a.deadline, submitted: a.submitted } );
  assignmentsNextId += 1;
  res.redirect('/courses/' + findCourseIndex( a.course_id ) );
});

// Edit
app.get("/assignments/edit/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, assignments ) ) return notFound( res );
  const a = assignments[ number ];
  res.render('assignments_edit', {id: number, data: a, course: courses[ findCourseIndex( a.course_id ) ]} );
});

// Update
app.post("/assignments/update/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, assignments ) ) return notFound( res );
  const a = readAssignment( req.body );
  if( a === null ) return badInput( res );
  assignments[ number ].course_id = a.course_id;
  assignments[ number ].title = a.title;
  assignments[ number ].deadline = a.deadline;
  assignments[ number ].submitted = a.submitted;
  res.redirect('/courses/' + findCourseIndex( a.course_id ) );
});

// Delete（確認画面）
app.get("/assignments/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, assignments ) ) return notFound( res );
  res.render('assignments_delete', {id: number, data: assignments[ number ]} );
});

// Delete（実際の削除）
app.post("/assignments/delete/:number", (req, res) => {
  const number = req.params.number;
  if( !isValidIndex( number, assignments ) ) return notFound( res );
  const courseId = assignments[ number ].course_id;
  assignments.splice( Number( number ), 1 );
  res.redirect('/courses/' + findCourseIndex( courseId ) );
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});


app.listen(8080, () => console.log("Example app listening on port 8080!"));
