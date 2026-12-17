import React, { useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Check,
  Search,
  Plus,
  PanelLeft,
  SquarePen,
  AudioLines,
  Folder,
  FolderOpen,
  Inbox,
  Clock3,
  Workflow,
  PanelRight,
  Terminal,
  Ellipsis,
  Monitor,
  Activity,
  Settings2,
  ListCheck,
  Layers,
  Expand,
  X,
  Play,
  Pause,
  RotateCcw,
  GitBranch,
  CornerDownRight,
  VolumeX,
  Volume2,
  MessagesSquare,
  SlidersHorizontal,
} from 'lucide-react';
import { start, messages, chapters } from './motion.js';
import './tour.css';

const agents = ['Codex', 'Claude Code', 'Kimi Code'];
const mark = ['codex-mark', 'claude', 'kimi'];
function Agent({ id = 0 }) {
  return <img className={'agent a' + id} src={'./assets/' + mark[id] + '.svg'} alt="" draggable="false" />;
}
function Team() {
  return (
    <span className="team">
      <Agent id={1} />
      <Agent />
      <Agent id={2} />
    </span>
  );
}
function Sidebar() {
  return (
    <aside>
      <div className="lights">
        <i />
        <i />
        <i />
        <PanelLeft />
      </div>
      {[
        [SquarePen, '新会话'],
        [Search, '搜索'],
        [Inbox, '收件箱'],
        [Activity, '活动'],
      ].map(([Icon, label], i) => (
        <div key={label} className={'nav nav' + i}>
          <Icon />
          {label}
          {i === 2 && <b id="unread">1</b>}
        </div>
      ))}
      <h4>
        项目
        <Plus />
      </h4>
      <div className="nav">
        <FolderOpen />
        Atlas Music
        <ChevronDown />
      </div>
      <div className="sessions">
        <div id="sessionName">每周听歌卡片</div>
        <div>我的播放列表</div>
        <div>搜索体验</div>
      </div>
      <div className="nav">
        <Folder />
        Studio
      </div>
      <h4>最近会话</h4>
      <div className="nav">整理访谈记录</div>
      <div className="nav">乐器采样库</div>
      <div className="spacer" />
      <div className="nav autoNav">
        <Clock3 />
        自动化
      </div>
      <div className="nav local">
        <Monitor />
        <i />
        本机
        <Settings2 />
      </div>
    </aside>
  );
}
function Topbar() {
  return (
    <header>
      <span className="project">
        <Folder />
        Atlas Music
        <ChevronDown />
      </span>
      <span id="pageName" />
      <span className="toolbar">
        <Workflow />
        工作流
        <Terminal />
        <PanelRight />
        <Ellipsis />
      </span>
    </header>
  );
}
function Chat() {
  const who = [0, 1, 0, 2, 1];
  return (
    <div id="chat" className="surface">
      {[0, 1, 2, 3].map((i) => (
        <div className="bubble" key={i} id={'q' + i}>
          {messages[i]}
        </div>
      ))}
      {who.map((id, i) => (
        <div className={'answer r' + i} key={i} id={'r' + i}>
          <b>
            <Agent id={id} />
            {agents[id]}
            {i === 4 && <em>主持</em>}
          </b>
          <p />
          <span className="dots">
            <i />
            <i />
            <i />
          </span>
        </div>
      ))}
      <div id="talkTitle">
        <Team />
        <b>协作讨论</b>3 位执行者
      </div>
    </div>
  );
}
function Picker() {
  return (
    <div id="picker" className="floating">
      <div className="list-title">
        执行者{' '}
        <span id="multi">
          <Check />
          多选
        </span>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="recipient" id={'pick' + i}>
          <Agent id={i} />
          <b>{agents[i]}</b>
          <Check />
        </div>
      ))}
      <div className="groupOpt">
        <span>
          <MessagesSquare />
          模式
        </span>
        <b id="mode">讨论</b>
        <ChevronRight />
      </div>
      <div className="groupOpt">
        <SlidersHorizontal />
        统一强度
        <ChevronRight />
      </div>
      <div id="profile">
        <Settings2 />
        执行者配置
        <ChevronRight />
      </div>
      <div className="floating" id="modes">
        <div id="talk">
          <MessagesSquare />
          协作讨论
          <Check />
        </div>
        <div id="pair">
          <GitBranch />
          并行比较
          <Check />
        </div>
      </div>
    </div>
  );
}
function Composer() {
  return (
    <div id="composer">
      <div className="transfer" id="transfer">
        <CornerDownRight />
        <b>原文转交</b>已带入本次对话
      </div>
      <div id="binding">
        <Layers />
        <span />
      </div>
      <div className="draft">
        <span />
        <i />
      </div>
      <div className="controls">
        <span>
          <Plus />
        </span>
        <div id="target">
          <Agent />
          <Agent id={1} />
          <Team />
          <b />
          <ChevronDown />
        </div>
        <span id="model">
          <span />
          <ChevronDown />
        </span>
        <span id="flowButton">
          <Workflow />
          工作流
        </span>
        <i className="capacity" />
        <span id="send">
          <ArrowUp />
        </span>
      </div>
      <Picker />
    </div>
  );
}
function Pulse() {
  return (
    <span className="pulse">
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} />
      ))}
    </span>
  );
}
function SoundCover({ next = false }) {
  return (
    <div className="cover">
      <div className="coverLight" />
      <div className="wave" />
      <div className="song">
        <span>本周单曲循环</span>
        <strong>{next ? '月光漫游' : '深蓝时刻'}</strong>
        <span>{next ? '31' : '26'} 次</span>
      </div>
      <Pulse />
    </div>
  );
}
function Stats({ next = false }) {
  const data = next ? [62, 87, 4, 55, 74, 42, 100] : [42, 65, 39, 88, 58, 100, 66];
  return (
    <div className="stats">
      <div className="digits">
        <span>本周听歌</span>
        <div>
          <strong>{next ? '15' : '12'}</strong>小时<strong>{next ? '08' : '36'}</strong>分
        </div>
      </div>
      <div className="bars">
        {data.map((h, i) => (
          <div key={i}>
            <i style={{ '--bar': h + '%', '--k': h, '--i': i }} />
            <span>{'一二三四五六日'[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
function Art({ next = false }) {
  return (
    <div className="art">
      <SoundCover next={next} />
      <Stats next={next} />
    </div>
  );
}
function Compare() {
  return (
    <div id="compare" className="surface">
      <div className="compareHead">
        <span className="team">
          <Agent id={1} />
          <Agent id={2} />
        </span>
        <b>并行创作</b>
        <span id="compareStatus" />
      </div>
      {[1, 2].map((id, i) => (
        <button
          type="button"
          data-choice={i + 1}
          aria-label={'选择方案' + 'AB'[i] + (i ? ' 听歌统计' : ' 歌曲声波')}
          className="candidate"
          key={id}
        >
          <div className="author">
            <em>{'AB'[i]}</em>
            <Agent id={id} />
            {agents[id]}
            <span>
              <Check />
            </span>
          </div>
          <Pulse />
          <p>{i ? '用七天的柱形图对比听歌时长' : '用声波记住这首歌'}</p>
        </button>
      ))}
      <div id="pairArt" className="art">
        <SoundCover />
        <Stats />
      </div>
      <div id="seam" />
      <button type="button" id="choose">
        <Layers />
        <span />
      </button>
      <div id="chosen">
        <span>
          <Check />
        </span>
        <b />
        <small />
      </div>
    </div>
  );
}
function Node({ agent, children, status }) {
  return (
    <div className="node" data-node={agent}>
      <b>
        <Agent id={agent} />
        {agents[agent]}
        <span>
          <Check />
        </span>
      </b>
      <strong>{children}</strong>
      <small>{status}</small>
    </div>
  );
}
function Graph() {
  return (
    <div id="workflow" className="surface">
      <div id="thread">
        <b>
          <Agent id={1} />
          Claude Code
        </b>
        <p />
        <div className="workStatus">
          <ListCheck />
          <span />
        </div>
        <div className="mini">
          <span>继续这段对话…</span>
          <div>
            <Plus />
            <Agent id={1} />
            Claude Code
            <ArrowUp />
          </div>
        </div>
      </div>
      <div id="canvas">
        <div className="bar">
          <Workflow />
          工作流<small>v1</small>
          <span className="follow">
            <Activity />
            跟随执行
          </span>
          <Expand />
          <X />
        </div>
        <div className="graphTitle">
          <strong>每周听歌卡片</strong>
          <span />
        </div>
        <div id="network">
          <svg id="cables" viewBox="0 0 800 420" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <g key={i}>
                <path pathLength="1" />
                <path pathLength="1" className="ray" />
                <circle r="5" />
              </g>
            ))}
          </svg>
          <div className="root">
            <AudioLines />
            <span />
          </div>
          <Node agent={1} status="申请写入">
            绘制声波
          </Node>
          <Node agent={2} status="申请写入">
            统计时长
          </Node>
          <Node agent={0} status="只读">
            核对数据
          </Node>
        </div>
        <button type="button" id="pending">
          <Inbox />
          <span />
          <ChevronRight />
        </button>
        <div className="working">
          <Pulse />
          正在执行
        </div>
        <button id="schedule" type="button">
          <Clock3 />
          设为定时任务
        </button>
      </div>
    </div>
  );
}
function Tray() {
  return (
    <div id="tray" className="surface">
      <div className="request">
        <div className="context">
          <Inbox />
          <b>收件箱</b>
          <small>Atlas Music · 每周听歌卡片</small>
        </div>
        <div className="sheet">
          <h2 />
          <p>只允许本次修改，其他写入仍需确认。</p>
          {[1, 2].map((id, i) => (
            <div className="file" key={id}>
              <Agent id={id} />
              <div>
                <b>{agents[id]}</b>
                <span>{i ? 'listening.ts' : 'Waveform.tsx'}</span>
              </div>
              <small>拒绝</small>
              <button type="button" className="permit">
                <Check />
                允许
              </button>
            </div>
          ))}
          <div className="decision">
            <span>追问或补充说明…</span>
            <button type="button" id="confirm">
              确认决定
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
function Clock() {
  return (
    <div id="clock">
      <div>
        {Array.from({ length: 60 }, (_, i) => (
          <i key={i} style={{ transform: 'rotate(' + i * 6 + 'deg)' }} />
        ))}
      </div>
      <i />
      <i />
      <b />
      <span>
        <Check />
      </span>
    </div>
  );
}
function Schedule() {
  return (
    <div id="automation" className="surface">
      <div className="request">
        <div className="context">
          <Clock3 />
          <b>自动化</b>
        </div>
        <div className="sheet">
          <h2>生成每周听歌卡片</h2>
          <p>
            <Workflow />
            运行工作流 · Atlas Music
          </p>
          <div className="plan">
            <div>
              <div>每周</div>
              <div className="days">
                {[...'一二三四五六日'].map((i) => (
                  <b key={i}>{i}</b>
                ))}
              </div>
              <strong>
                0
                <span>
                  <i>8</i>
                  <i>9</i>
                </span>
                :00
              </strong>{' '}
              本机时间
            </div>
          </div>
          <div className="decision">
            <span>每周一 09:00 自动生成</span>
            <button type="button" id="enable">
              启用定时任务
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
function Cursor() {
  return (
    <div id="cursor">
      <i />
      <svg width="32" height="38" viewBox="0 0 32 38">
        <path
          fill="#161923"
          strokeLinejoin="round"
          stroke="#fff"
          strokeWidth="1.8"
          d="M2 2L3 30 10 23 16 35 22 32 16 20 26 19Z"
        />
      </svg>
    </div>
  );
}
function Client() {
  return (
    <div id="window">
      <Sidebar />
      <Topbar />
      <Chat />
      <Compare />
      <Composer />
      <Graph />
      <Tray />
      <Schedule />
      <Clock />
      <div id="result">
        <b>周一&nbsp; 09:00</b>
        <span>定时任务已完成</span>
      </div>
      <div className="finished">
        <strong>新的一周，新的单曲</strong>
        <Art next />
      </div>
      <Cursor />
    </div>
  );
}
function Hero() {
  return (
    <>
      <h1 id="wordmark">
        <img alt="Legato" width="400" height="144" src="./assets/Legato-Light.svg" />
      </h1>
      <div id="welcome">
        <p>一场对话，多个 AI 接力。</p>
        <button type="button" className="download" aria-describedby="status" aria-disabled="true" disabled>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.2 1c.1 1.3-.49 2.56-1.28 3.48-.87 1-2.13 1.67-3.36 1.56-.13-1.18.44-2.48 1.21-3.35C14.62 1.74 16.06 1.05 17.2 1ZM20.8 8.3a5.08 5.08 0 0 0-2.45 4.31c.01 2.1 1.39 3.95 3.08 4.64-.27.88-.74 1.81-1.31 2.69-1 1.41-2.05 3-3.67 2.98-1.44-.02-1.9-.95-3.78-.95-1.85 0-2.44.93-3.84.98-1.56.05-2.77-1.62-3.76-3.07C2.32 15.99 1.41 10.49 4.3 7.83 5.44 6.77 6.76 6.3 8.11 6.3c1.48 0 3.09 1.01 4.07 1.01 1.03 0 2.82-1.08 4.51-1.08 1.6 0 3.05.61 4.11 2.07Z" />
          </svg>
          下载 Mac 版
        </button>
        <small id="status">内测中，暂未开放下载</small>
      </div>
      <button type="button" id="dive">
        <span>向下滚动，体验 Legato</span>
        <ArrowDown />
      </button>
      <button type="button" id="again">
        <RotateCcw />
        再看一次
      </button>
    </>
  );
}
function Transport() {
  return (
    <>
      <div className="player">
        <button type="button" id="play" title="播放演示" aria-label="播放演示">
          <Play fill="currentColor" />
          <Pause fill="currentColor" />
          <span>播放演示</span>
        </button>
        <button type="button" id="audio" title="开启声音" aria-label="开启声音" aria-pressed="false">
          <VolumeX />
          <Volume2 />
        </button>
      </div>
      <nav id="transport" aria-label="章节">
        <button type="button" id="back" aria-label="上一步">
          <ArrowLeft />
        </button>
        <div id="track">
          {chapters.map(([s, title]) => (
            <button key={s} type="button" aria-label={title} data-time={s}>
              <i />
              <span>{title}</span>
            </button>
          ))}
        </div>
        <button type="button" id="next" aria-label="下一步">
          <ArrowRight />
        </button>
      </nav>
      <div className="sr" aria-live="polite" id="live" />
    </>
  );
}
function Tour() {
  const ref = useRef();
  useLayoutEffect(() => start(ref.current), []);
  return (
    <div id="stage" ref={ref}>
      <canvas id="silk" aria-hidden="true" />
      <Client />
      <div id="encore" aria-hidden="true">
        <div className="wave" />
        <div className="wave" />
      </div>
      <div id="pass" aria-hidden="true" />
      <Hero />
      <Transport />
    </div>
  );
}
createRoot(document.getElementById('tour')).render(<Tour />);
