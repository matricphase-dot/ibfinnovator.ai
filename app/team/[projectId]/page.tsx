"use client";
import AppShell from "@/components/AppShell";
import { Loader2, Plus, Send, Users } from "lucide-react";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import FileUploader, { type UploadedFile } from "@/components/FileUploader";
import AttachmentPreview from "@/components/AttachmentPreview";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { getSigninUrl } from "@/lib/auth/domain";
export default function Team() {
  const { projectId } = useParams<{ projectId: string }>(),
    [d, setD] = useState<any>(null),
    [loading, setLoading] = useState(true),
    [channel, setChannel] = useState("General"),
    [text, setText] = useState(""),
    [files, setFiles] = useState<UploadedFile[]>([]),
    [showUpload, setShowUpload] = useState(false),
    [typing, setTyping] = useState(""),
    [me, setMe] = useState<any>(null),
    [task, setTask] = useState(""),
    presence = useRef<any>(null),
    typingTimer = useRef<any>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/team/${projectId}`, { cache: "no-store" });
      const x = await r.json().catch(() => ({}));
      if (!r.ok) {
        // ROOT FIX: defaults + 404 guard (was: stale room persists, .members crash).
        if (r.status === 401) {
          window.location.assign(getSigninUrl(`/team/${projectId}`));
          return;
        }
        if (r.status === 404) setD(null);
        toast.error(typeof x?.error === "string" ? x.error : "Unable to load team");
      } else {
        setD({
          project: x.project || null,
          members: Array.isArray(x.members) ? x.members : [],
          messages: Array.isArray(x.messages) ? x.messages : [],
          tasks: Array.isArray(x.tasks) ? x.tasks : [],
          room: x.room || null,
        });
      }
    } catch {
      toast.error("Network error — retrying");
    } finally {
      setLoading(false);
    }
  }, [projectId]);
  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then(setMe);
  }, []);
  useEffect(() => {
    if (!d?.room?.id) return;
    let c: any;
    let supabase: ReturnType<typeof getSupabaseBrowser> | null = null;
    try {
      supabase = getSupabaseBrowser();
      c = supabase
        .channel(`team-presence-${d.room.id}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "messages",
            filter: `room_id=eq.${d.room.id}`,
          },
          load,
        )
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "message_reactions" },
          load,
        )
        .on("broadcast", { event: "typing" }, ({ payload }: any) => {
          if (payload.profileId !== me?.id) {
            setTyping(payload.name || "Someone");
            clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(() => setTyping(""), 1800);
          }
        })
        .subscribe();
      presence.current = c;
    } catch {}
    return () => {
      clearTimeout(typingTimer.current);
      if (supabase && c) void supabase.removeChannel(c);
    };
  }, [d?.room?.id, me?.id, load]);
  async function message() {
    if (!text.trim()) return;
    const r = await fetch("/api/team/messages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        room_id: d.room.id,
        channel,
        content: text,
        attachments: files.map((f) => f.url),
      }),
    });
    if (r.ok) {
      setText("");
      setFiles([]);
      setShowUpload(false);
      load();
    } else toast.error("Could not send message");
  }
  async function addTask() {
    if (!task.trim()) return;
    const r = await fetch("/api/team/tasks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ room_id: d.room.id, channel, title: task }),
    });
    if (r.ok) {
      setTask("");
      load();
    } else toast.error("Could not add task");
  }
  async function move(id: string, status: string) {
    await fetch("/api/team/tasks", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    load();
  }
  async function react(message_id: string, emoji: string) {
    await fetch("/api/team/reactions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message_id, emoji }),
    });
    load();
  }
  async function pin(id: string, pinned: boolean) {
    await fetch("/api/team/messages", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, pinned }),
    });
    load();
  }
  if (loading)
    return (
      <AppShell>
        <div className="min-h-[70vh] grid place-items-center">
          <Loader2 className="animate-spin text-cyan-300" />
        </div>
      </AppShell>
    );
  if (!d)
    return (
      <AppShell>
        <div className="p-10 text-center">Team room unavailable.</div>
      </AppShell>
    );
  const messages = d.messages.filter((m: any) => m.channel === channel);
  return (
    <AppShell>
      <div className="p-5 md:p-8 max-w-7xl mx-auto">
        <div className="flex items-center">
          <span className="w-12 h-12 rounded-xl bg-cyan-300 text-slate-950 grid place-items-center font-black">
            {(d.project?.title||'IB').slice(0,2).toUpperCase()}
          </span>
          <div className="ml-3">
            <h1 className="text-xl font-black">{d.project.title}</h1>
            <p className="text-xs text-slate-500">
              Team workspace · {d.members.length} members
            </p>
          </div>
        </div>
        <div className="grid lg:grid-cols-[210px_1fr_360px] gap-5 mt-7">
          <aside className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-black text-slate-500">CHANNELS</p>
            {d.room.channels.map((x: string) => (
              <button
                onClick={() => setChannel(x)}
                className={`w-full text-left p-2.5 rounded-lg mt-2 text-sm font-semibold ${x === channel ? "bg-cyan-300/10 text-cyan-300" : "text-slate-400"}`}
                key={x}
              >
                # {x}
              </button>
            ))}
            <p className="text-xs font-black text-slate-500 mt-7">MEMBERS</p>
            {d.members.map((m: any) => (
              <div className="flex items-center gap-2 mt-3" key={m.user_id}>
                <span className="h-7 w-7 rounded-full bg-cyan-300/10 text-cyan-300 grid place-items-center text-[9px]">
                  {(m.profile?.name||'IB').slice(0,2).toUpperCase()}
                </span>
                <span className="text-xs">
                  {m.profile?.name}
                  {m.profile?.username && (
                    <small className="block text-cyan-300">
                      @{m.profile.username}
                    </small>
                  )}
                </span>
              </div>
            ))}
          </aside>
          <section className="bg-white border border-slate-200 rounded-2xl min-h-[560px] flex flex-col">
            <div className="p-4 border-b border-white/[.07]">
              <b># {channel}</b>
              {typing && (
                <span className="text-xs text-cyan-300 ml-3">
                  {typing} is typing…
                </span>
              )}
            </div>
            <div className="p-5 space-y-5 flex-1 overflow-auto">
              {messages.length ? (
                messages.map((m: any) => (
                  <div className="flex gap-3" key={m.id}>
                    <span className="w-9 h-9 rounded-full bg-cyan-300/10 text-cyan-300 grid place-items-center text-xs">
                      {(m.sender?.name||'IB').slice(0,2).toUpperCase()}
                    </span>
                    <div className="flex-1">
                      <div className="flex">
                        <b className="text-sm">{m.sender?.name}</b>
                        {m.sender?.username && (
                          <span className="text-[10px] text-cyan-300 ml-2">
                            @{m.sender.username}
                          </span>
                        )}
                        {m.pinned && (
                          <span className="ml-2 text-[9px] text-amber-300">
                            PINNED
                          </span>
                        )}
                        <button
                          onClick={() => pin(m.id, !m.pinned)}
                          className="ml-auto text-[10px] text-slate-500 hover:text-cyan-300"
                        >
                          {m.pinned ? "Unpin" : "Pin"}
                        </button>
                      </div>
                      <p className="text-sm text-slate-400 mt-1">{m.content}</p>
                      <AttachmentPreview attachments={m.attachments} />
                      <div className="flex gap-1 mt-2">
                        {["👍", "❤️", "🚀"].map((e) => (
                          <button
                            key={e}
                            onClick={() => react(m.id, e)}
                            className="px-2 py-1 rounded-full bg-white/[.04] text-[10px]"
                          >
                            {e}{" "}
                            {m.reactions?.filter((r: any) => r.emoji === e)
                              .length || ""}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 text-center mt-20">
                  No messages in this channel yet.
                </p>
              )}
            </div>
            <div className="mx-4">
              {showUpload && (
                <FileUploader
                  bucket="team-files"
                  folderKey={d.room.id}
                  multiple
                  onUploaded={setFiles}
                  label="Attach team files"
                />
              )}
            </div>
            <div className="m-4 flex gap-2">
              <button
                aria-label="Attach files"
                onClick={() => setShowUpload(!showUpload)}
                className="btn btn-secondary !px-3"
              >
                +
              </button>
              <input
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  void presence.current?.send({
                    type: "broadcast",
                    event: "typing",
                    payload: { profileId: me?.id, name: me?.name },
                  });
                }}
                onKeyDown={(e) => e.key === "Enter" && message()}
                className="field"
                placeholder={`Message #${channel}`}
              />
              <button onClick={message} className="btn btn-primary">
                <Send size={16} />
              </button>
            </div>
          </section>
          <aside className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="flex">
              <div>
                <b>Task board</b>
                <p className="text-xs text-slate-500 mt-1">
                  Channel: {channel}
                </p>
              </div>
              <Users className="ml-auto text-cyan-300" />
            </div>
            <div className="flex gap-2 mt-4">
              <input
                value={task}
                onChange={(e) => setTask(e.target.value)}
                className="field !py-2"
                placeholder="Add a task"
              />
              <button onClick={addTask} className="btn btn-primary !px-3">
                <Plus size={15} />
              </button>
            </div>
            {["TODO", "IN_PROGRESS", "DONE"].map((status) => (
              <div className="mt-5" key={status}>
                <p className="text-[9px] tracking-widest text-slate-500 font-bold">
                  {status.replace("_", " ")}
                </p>
                <div className="space-y-2 mt-2">
                  {d.tasks
                    .filter(
                      (t: any) => t.status === status && t.channel === channel,
                    )
                    .map((t: any) => (
                      <div
                        className="p-3 rounded-xl border border-white/[.07] bg-white/[.02]"
                        key={t.id}
                      >
                        <p className="text-xs font-bold">{t.title}</p>
                        <select
                          value={t.status}
                          onChange={(e) => move(t.id, e.target.value)}
                          className="mt-2 bg-transparent text-[10px] text-cyan-300 outline-none"
                        >
                          <option value="TODO">To do</option>
                          <option value="IN_PROGRESS">In progress</option>
                          <option value="DONE">Done</option>
                        </select>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
