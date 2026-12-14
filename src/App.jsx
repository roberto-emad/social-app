import React, { useEffect, useState } from 'react';
import { idOf, pathId, readSession, request, saveSession } from './api.js';

import { LanguageProvider, LanguagePicker, useLanguage } from './language.jsx';

const routes = ['/login', '/signup'];
const currentRoute = () => window.location.hash.slice(1) || '/';
const go = route => { window.location.hash = route; };
const fullName = (user, t) => user?.name || user?.username || t('member');
const authoredBy = item => item.user ?? item.commentCreator ?? item.author;
const owns = (user, item) => {
  const author = authoredBy(item);
  return Boolean(idOf(user) && idOf(user) === (typeof author === 'string' ? author : idOf(author)));
};
const formatDate = (value, locale) => value && !Number.isNaN(Date.parse(value))
  ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(value))
  : '';
const icons = {
  home: 'M3 10 12 3l9 7v10H3z M9 20v-7h6v7',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
  lock: 'M6 11V7a6 6 0 0 1 12 0v4M4 11h16v10H4zM12 15v2',
  chat: 'M20 16a2 2 0 0 1-2 2H9l-5 3V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z',
  heart: 'M20.8 5.7a5 5 0 0 0-7.1 0L12 7.4l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.2a5 5 0 0 0 0-7.1Z',
  plus: 'M12 5v14M5 12h14',
  exit: 'M10 4H4v16h6M9 12h12m-4-4 4 4-4 4',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'
};

function Icon({ name }) {
  return <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={icons[name]} />
  </svg>;
}

function Brand() {
  return <a href="#/" className="brand"><span className="logo"><Icon name="chat" /></span><bdi>Social App</bdi></a>;
}

function Avatar({ user, large = false }) {
  const { t } = useLanguage();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [user?.photo]);
  return <span className={'avatar' + (large ? ' large' : '')} aria-hidden="true">
    {user?.photo && !failed ? <img src={user.photo} alt="" onError={() => setFailed(true)} />
      : fullName(user, t).trim()[0]}
  </span>;
}

function ErrorMessage({ message }) {
  const { t } = useLanguage();
  return message && <p className="error" role="alert" dir="auto">{t(message)}</p>;
}

function Field({ label, name, type = 'text', autoComplete }) {
  return <label className="field">{label}
    <input name={name} type={type} autoComplete={autoComplete} required />
  </label>;
}

function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

function Auth({ signup, onSession, notice, target }) {
  const { t } = useLanguage();
  const { busy, error, run } = useAction();
  function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      if (signup && data.password !== data.rePassword) throw new Error('mismatch');
      const { data: session } = await request('/users/' + (signup ? 'signup' : 'signin'), {
        method: 'POST', body: data
      });
      if (!session?.token) throw new Error('sessionError');
      onSession(session);
      go(target);
    });
  }
  return <main className="auth">
    <section className="auth-form">
      <div className="auth-top"><Brand /><LanguagePicker /></div>
      <h1>{signup ? t('createAccount') : t('welcome')}</h1>
      <p className="muted">{signup ? t('signupIntro') : t('loginIntro')}</p>
      {notice && <p role="status" className="notice">{t(notice)}</p>}
      <form className="stack" onSubmit={submit}>
        {signup ? <>
          <div className="fields">
            <Field label={t('name')} name="name" autoComplete="name" />
            <Field label={t('username')} name="username" autoComplete="username" />
          </div>
          <Field label={t('email')} name="email" type="email" autoComplete="email" />
          <div className="fields">
            <Field label={t('birthday')} name="dateOfBirth" type="date" autoComplete="bday" />
            <label className="field">{t('gender')}<select name="gender" required defaultValue="">
              <option value="" disabled>{t('select')}</option><option value="female">{t('female')}</option><option value="male">{t('male')}</option>
            </select></label>
          </div>
        </> : <Field label={t('loginId')} name="login" autoComplete="username" />}
        <Field label={t('password')} name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} />
        {signup && <Field label={t('confirmPassword')} name="rePassword" type="password" autoComplete="new-password" />}
        <ErrorMessage message={error} />
        <button className="primary" disabled={busy}>{busy ? t('loading') : signup ? t('signup') : t('login')}</button>
      </form>
      <p className="auth-switch">{signup ? t('existingAccount') : t('newAccount')}{' '}
        <a href={signup ? '#/login' : '#/signup'}>{signup ? t('signInLink') : t('signUpLink')}</a>
      </p>
    </section>
    <div className="auth-art" aria-hidden="true">
      <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
      <div className="bubble one"><Icon name="chat" /><i /><i /></div>
      <div className="bubble two"><Icon name="user" /><i /><i /></div>
      <span className="spark first">✦</span><span className="spark second">✧</span>
    </div>
  </main>;
}

function Editor({ kind, item, send, close }) {
  const { t } = useLanguage();
  const [fileName, setFileName] = useState('');
  const { busy, error, run } = useAction();
  const isPost = kind === 'post';
  const field = isPost ? 'body' : 'content';
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const text = body.get(field).trim();
    const image = body.get('image');
    if (!image?.size) body.delete('image');
    run(async () => {
      if (!text && !image?.size && (!item?.image || body.has('removeImage'))) {
        throw new Error('emptyEditor');
      }
      body.set(field, text || ' ');
      await send(body);
      form.reset();
      close?.();
    });
  }
  const placeholder = isPost ? t('postPlaceholder') : t('commentPlaceholder');
  return <form className="editor stack" onSubmit={submit} onReset={() => setFileName('')}>
    <textarea aria-label={placeholder} name={field} placeholder={placeholder} rows={isPost ? 3 : 2}
      defaultValue={item?.[field] || ''} dir="auto" />
    <div className="editor-actions">
      <label className="file quiet">
        <span dir="auto">{fileName || t('chooseImage')}</span>
        <input type="file" name="image" accept="image/*" aria-label={t('chooseImage')}
          onChange={event => setFileName(event.target.files[0]?.name || '')} />
      </label>
      {isPost && item?.image && <label><input type="checkbox" name="removeImage" value="true" /> {t('removeImage')}</label>}
      <span className="spacer" />
      {close && <button className="quiet" type="button" onClick={close} disabled={busy}>{t('cancel')}</button>}
      <button className="primary" disabled={busy}>{busy ? t('saving') : item ? t('save') : isPost ? t('publish') : t('send')}</button>
    </div>
    <ErrorMessage message={error} />
  </form>;
}

function LikeButton({ post, user, path, call }) {
  const { t } = useLanguage();
  const { busy, error, run } = useAction();
  const [updatedPost, setUpdatedPost] = useState(null);
  const current = updatedPost ?? post;
  const likes = current.likes ?? [];
  const liked = likes.some(like => (typeof like === 'string' ? like : idOf(like)) === idOf(user));
  const count = current.likesCount ?? likes.length;

  return <>
    <button type="button" className="like-button" disabled={busy || !idOf(user)} aria-pressed={liked}
      onClick={() => run(async () => {
        const { data } = await call(path + '/like', { method: 'PUT' });
        setUpdatedPost(data.post);
      })}>
      <Icon name="heart" /> {t('like')} <span className="count" aria-live="polite">{count}</span>
    </button>
    <ErrorMessage message={error} />
  </>;
}

function MessageCard({ item, user, kind, path, call, changed, details, mayDelete = false }) {
  const { t, locale } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { busy, error, run } = useAction();
  const isPost = kind === 'post';
  const own = owns(user, item);
  const author = authoredBy(item);
  const date = formatDate(item.createdAt, locale);
  return <article className={isPost ? 'card post' : 'comment'}>
    <div className="byline">
      <Avatar user={author} />
      <div><strong dir="auto">{fullName(author, t)}</strong>{date && <small>{date}</small>}</div>
      <span className="spacer" />
      {!editing && own && <button className="quiet" onClick={() => setEditing(true)} disabled={busy || confirming}>{t('edit')}</button>}
      {!editing && (own || mayDelete) && <button className="quiet danger" onClick={() => setConfirming(true)} disabled={busy || confirming}>{t('delete')}</button>}
    </div>
    {confirming && <div className="confirm" role="group" aria-label={t('confirmDelete')}>
      <span>{t(isPost ? 'deletePost' : 'deleteComment')}</span>
      <button disabled={busy} className="quiet" onClick={() => setConfirming(false)}>{t('cancel')}</button>
      <button disabled={busy} className="danger-button" onClick={() => run(async () => {
        await call(path, { method: 'DELETE' });
        setConfirming(false);
        changed(true);
      })}>{t('delete')}</button>
    </div>}
    <ErrorMessage message={error} />
    {editing ? <Editor kind={kind} item={item} close={() => setEditing(false)} send={async body => {
      await call(path, { method: 'PUT', body });
      changed(false);
    }} /> : <>
      {item[isPost ? 'body' : 'content']?.trim() && <p className="message" dir="auto">{item[isPost ? 'body' : 'content']}</p>}
      {item.image && <img className="post-image" src={item.image} alt={isPost ? t('postImage') : t('commentImage')} loading="lazy" />}
    </>}
    {isPost && <footer className="post-actions">
      <LikeButton post={item} {...{ user, path, call }} />
      {!details && <a href={'#' + path}><Icon name="chat" /> {t('viewComments')}
        {Number.isInteger(item.commentsCount) && <span className="count">{item.commentsCount}</span>}
      </a>}
    </footer>}
  </article>;
}

function useResource(call, path) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState(null);
  const refresh = () => setVersion(value => value + 1);
  useEffect(() => {
    const controller = new AbortController();
    call(path, { signal: controller.signal }).then(result => {
      if (!controller.signal.aborted) setState({ path, version, result });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ path, version, error: error.message });
    });
    return () => controller.abort();
  }, [call, path, version]);
  const current = state?.path === path && state.version === version ? state : null;
  return { ...current, loading: !current, refresh };
}

function Status({ state }) {
  const { t } = useLanguage();
  if (state.loading) return <p className="card status" role="status">{t('loading')}</p>;
  if (state.error) return <div className="card status">
    <ErrorMessage message={state.error} /><button className="quiet" onClick={state.refresh}>{t('retry')}</button>
  </div>;
  return null;
}

function Collection({ call, path, name, empty, render, reload = 0 }) {
  return <CollectionPage key={path + ':' + reload} {...{ call, path, name, empty, render }} />;
}

function CollectionPage({ call, path, name, empty, render }) {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const state = useResource(call, path + '?page=' + page + '&limit=12');
  const items = state.result?.data?.[name] || [];
  const meta = state.result?.meta?.pagination ?? state.result?.meta ?? {};
  const hasNext = meta.hasNextPage ?? meta.hasNext ?? (meta.totalPages != null
    ? page < meta.totalPages : items.length === 12);
  return <div className="list">
    <Status state={state} />
    {state.result && (items.length ? items.map(item => render(item, state.refresh))
      : <p className="card status">{empty}</p>)}
    {(page > 1 || (state.result && hasNext)) && <nav className="pagination" aria-label={t('pagination')}>
      <button className="quiet" disabled={page === 1 || state.loading} onClick={() => setPage(page - 1)}>{t('previous')}</button>
      <span>{t('page')} {page}</span>
      <button className="quiet" disabled={!hasNext || state.loading || Boolean(state.error)} onClick={() => setPage(page + 1)}>{t('next')}</button>
    </nav>}
  </div>;
}

function PostList({ call, user, path, reload }) {
  const { t } = useLanguage();
  return <Collection call={call} path={path} name="posts" reload={reload} empty={t('noPosts')}
    render={(item, changed) => <MessageCard key={idOf(item)} kind="post" {...{ item, user, call, changed }}
      path={'/posts/' + pathId(idOf(item))} />} />;
}

function Feed({ call, user }) {
  const { t } = useLanguage();
  const [reload, setReload] = useState(0);
  return <>
    <h1>{t('latestPosts')}</h1>
    <section className="card composer" aria-labelledby="compose-title">
      <div className="byline"><Avatar user={user} /><h2 id="compose-title">{t('newPost')}</h2></div>
      <Editor kind="post" send={async body => {
        await call('/posts', { method: 'POST', body });
        setReload(value => value + 1);
      }} />
    </section>
    <div className="section-title"><Icon name="grid" /><h2>{t('allPosts')}</h2></div>
    <PostList path="/posts" {...{ call, user, reload }} />
  </>;
}

function Details({ call, user, path }) {
  const { t } = useLanguage();
  const state = useResource(call, path);
  const [reload, setReload] = useState(0);
  const post = state.result?.data?.post;
  const commentsPath = path + '/comments';
  return <>
    <a className="back" href="#/">{t('home')}</a>
    <h1>{t('postDetails')}</h1>
    <Status state={state} />
    {post && <>
      <MessageCard kind="post" item={post} {...{ user, path, call }} details
        changed={removed => removed ? go('/') : state.refresh()} />
      <section className="card comments" aria-labelledby="comments-title">
        <h2 id="comments-title">{t('comments')}</h2>
        <Editor kind="comment" send={async body => {
          await call(commentsPath, { method: 'POST', body });
          setReload(value => value + 1);
        }} />
        <Collection call={call} path={commentsPath} reload={reload} name="comments" empty={t('noComments')}
          render={(item, changed) => <MessageCard key={idOf(item)} kind="comment" {...{ item, user, call, changed }}
            mayDelete={owns(user, post)} path={commentsPath + '/' + pathId(idOf(item))} />} />
      </section>
    </>}
  </>;
}

function Profile({ call, user }) {
  const { t } = useLanguage();
  const profile = useResource(call, '/users/profile-data');
  const account = profile.result?.data?.user || user;
  return <>
    <h1>{t('profile')}</h1>
    <Status state={profile} />
    <section className="card profile">
      <div className="cover" />
      <div className="profile-body">
        <Avatar user={account} large />
        <h2 dir="auto">{fullName(account, t)}</h2>
        {account?.username && <p className="muted" dir="ltr">@{account.username}</p>}
        {account?.email && <p className="muted" dir="ltr">{account.email}</p>}
        <a className="quiet" href="#/settings">{t('changePassword')}</a>
      </div>
    </section>
    <div className="section-title"><Icon name="grid" /><h2>{t('myPosts')}</h2></div>
    {idOf(account) && <PostList path={'/users/' + pathId(idOf(account)) + '/posts'} {...{ call, user }} />}
  </>;
}

function Settings({ call, onToken }) {
  const { t } = useLanguage();
  const { busy, error, run } = useAction();
  const [saved, setSaved] = useState(false);
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const { password, newPassword, confirmPassword } = Object.fromEntries(new FormData(form));
    setSaved(false);
    run(async () => {
      if (newPassword !== confirmPassword) throw new Error('mismatch');
      if (newPassword === password) throw new Error('differentPassword');
      const { data } = await call('/users/change-password', { method: 'PATCH', body: { password, newPassword } });
      onToken(data?.token);
      form.reset();
      setSaved(true);
    });
  }
  return <>
    <h1>{t('changePassword')}</h1>
    <form className="card settings stack" onSubmit={submit}>
      <Field label={t('currentPassword')} name="password" type="password" autoComplete="current-password" />
      <Field label={t('newPassword')} name="newPassword" type="password" autoComplete="new-password" />
      <Field label={t('confirmNewPassword')} name="confirmPassword" type="password" autoComplete="new-password" />
      <ErrorMessage message={error} />
      {saved && <p className="notice" role="status">{t('passwordSaved')}</p>}
      <button className="primary" disabled={busy}>{busy ? t('saving') : t('savePassword')}</button>
    </form>
  </>;
}

export function App() {
  return <LanguageProvider><SocialApp /></LanguageProvider>;
}

function SocialApp() {
  const { t } = useLanguage();
  const [route, setRoute] = useState(currentRoute);
  const [target, setTarget] = useState(() => routes.includes(currentRoute()) ? '/' : currentRoute());
  const [session, setSession] = useState(readSession);
  const [notice, setNotice] = useState('');
  function updateSession(value) {
    saveSession(value);
    setSession(value);
  }
  const token = session?.token;
  const call = React.useCallback((path, options) => request(path, { ...options, token }), [token]);
  useEffect(() => {
    function handleRoute() {
      setRoute(currentRoute());
      window.scrollTo(0, 0);
    }
    function expire() {
      const path = currentRoute();
      setTarget(routes.includes(path) ? '/' : path);
      updateSession(null);
      setNotice('sessionExpired');
      go('/login');
    }
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('social-app-session-expired', expire);
    return () => {
      window.removeEventListener('hashchange', handleRoute);
      window.removeEventListener('social-app-session-expired', expire);
    };
  }, []);

  const signup = route === '/signup';
  if (!token) return <Auth key={signup ? 'signup' : 'login'} {...{ signup, notice, target }}
    onSession={value => { setNotice(''); updateSession(value); }} />;

  const user = session.user;
  const profile = route === '/profile';
  const settings = route === '/settings';
  const details = /^\/posts\/[^/?#]+$/.test(route);
  const nav = [
    { href: '/', icon: 'home', label: t('home'), active: !profile && !settings },
    { href: '/profile', icon: 'user', label: t('profile'), active: profile },
    { href: '/settings', icon: 'lock', label: t('password'), active: settings }
  ];
  return <>
    <header className="top"><div className="top-inner">
      <Brand /><div className="header-actions"><LanguagePicker /><a className="account" href="#/profile"><Avatar user={user} /><span dir="auto">{fullName(user, t)}</span></a></div>
    </div></header>
    <div className="layout">
      <aside className="sidebar">
        <nav aria-label={t('navigation')}>
          {nav.map(({ href, icon, label, active }) => <a key={href} href={'#' + href}
            aria-current={active ? 'page' : undefined}><Icon name={icon} />{label}</a>)}
        </nav>
        <button className="quiet logout" onClick={() => {
          setTarget('/');
          updateSession(null);
          go('/login');
        }}><Icon name="exit" /> {t('logout')}</button>
      </aside>
      <main className="content" key={route}>
        {profile ? <Profile {...{ call, user }} />
          : settings ? <Settings call={call} onToken={next => {
            if (next) updateSession({ ...session, token: next });
          }} />
          : details ? <Details {...{ call, user }} path={route} />
          : <Feed {...{ call, user }} />}
      </main>
    </div>
  </>;
}


