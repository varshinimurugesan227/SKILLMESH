import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Crown,
  DollarSign,
  Heart,
  Lock,
  MessageSquare,
  Plus,
  Send,
  Star,
  User,
  UserPlus,
  Users,
  Video,
  X,
} from 'lucide-react';
import { ALL_DOMAINS } from '../../data/initialData';
import {
  CommunityKnowledgePost,
  CommunityMessage,
  CommunityPeer,
  CommunityWorkshop,
  MarketplaceBooking,
  MarketplaceListing,
  SkillDomain,
  SkillNode,
  StudentProfile,
} from '../../types/skillmesh';

interface CommunityPageProps {
  student: StudentProfile;
  skills: SkillNode[];
  listings: MarketplaceListing[];
  bookings: MarketplaceBooking[];
  peers: CommunityPeer[];
  messages: CommunityMessage[];
  posts: CommunityKnowledgePost[];
  workshops: CommunityWorkshop[];
  onUpgradePlan: (plan: 'FREE' | 'PREMIUM') => void;
  onBookSession: (booking: MarketplaceBooking) => void;
  onAddListing: (listing: MarketplaceListing) => void;
  onCompleteBooking: (bookingId: string) => void;
  onToggleConnectPeer: (peerId: string) => void;
  onSendMessage: (channel: string, text: string) => void;
  onAddPost: (title: string, domain: SkillDomain, summary: string) => void;
  onToggleLikePost: (postId: string) => void;
  onToggleWorkshop: (workshopId: string) => void;
}

export function CommunityPage({
  student,
  skills,
  listings,
  bookings,
  peers,
  messages,
  posts,
  workshops,
  onUpgradePlan,
  onBookSession,
  onAddListing,
  onCompleteBooking,
  onToggleConnectPeer,
  onSendMessage,
  onAddPost,
  onToggleLikePost,
  onToggleWorkshop,
}: CommunityPageProps) {
  const isPremium = student.membershipPlan === 'PREMIUM';
  const [tab, setTab] = useState<'connect' | 'knowledge' | 'mentoring' | 'workshops'>('connect');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Communication & Collaboration state
  const [activeChannel, setActiveChannel] = useState('Data Science Study Room');
  const [chatDraft, setChatDraft] = useState('');

  // Knowledge sharing state
  const [postTitle, setPostTitle] = useState('');
  const [postDomain, setPostDomain] = useState<SkillDomain>(student.targetDomain);
  const [postSummary, setPostSummary] = useState('');

  // Mentoring & Paid Teaching state
  const [mentorMode, setMentorMode] = useState<'book' | 'teach'>('book');
  const [bookingListing, setBookingListing] = useState<MarketplaceListing | null>(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [teachSkillId, setTeachSkillId] = useState(
    student.existingSkills[0]?.skillId || skills[0]?.id || 'python'
  );
  const [teachTitle, setTeachTitle] = useState('');
  const [teachDesc, setTeachDesc] = useState('');
  const [teachPrice, setTeachPrice] = useState(20);
  const [teachDuration, setTeachDuration] = useState(45);
  const [teachSlots, setTeachSlots] = useState('Wed 6:00 PM, Sat 10:00 AM');
  const [toast, setToast] = useState('');

  const myProviderListings = useMemo(
    () => listings.filter((l) => l.providerId === student.id || l.isUserListing),
    [listings, student.id]
  );
  const myProviderBookings = useMemo(
    () => bookings.filter((b) => b.providerName === student.fullName),
    [bookings, student.fullName]
  );
  const myLearnerBookings = useMemo(
    () => bookings.filter((b) => b.learnerName === student.fullName),
    [bookings, student.fullName]
  );

  const earnedTotal = myProviderBookings
    .filter((b) => b.status === 'Completed')
    .reduce((sum, b) => sum + b.amount, 0);
  const pendingTotal = myProviderBookings
    .filter((b) => b.status === 'Confirmed')
    .reduce((sum, b) => sum + b.amount, 0);

  const channelMessages = useMemo(
    () => messages.filter((m) => m.channel === activeChannel),
    [messages, activeChannel]
  );

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    onSendMessage(activeChannel, chatDraft.trim());
    setChatDraft('');
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postSummary.trim()) return;
    onAddPost(postTitle.trim(), postDomain, postSummary.trim());
    setPostTitle('');
    setPostSummary('');
    setToast('Shared your study note with the community!');
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingListing) return;
    const booking: MarketplaceBooking = {
      id: `book-${Date.now()}`,
      listingId: bookingListing.id,
      skillName: bookingListing.skillName,
      sessionTitle: bookingListing.title,
      providerName: bookingListing.providerName,
      learnerName: student.fullName,
      slot: selectedSlot || bookingListing.availability[0] || 'Flexible Slot',
      amount: bookingListing.pricePerSession,
      status: 'Confirmed',
      createdAt: new Date().toISOString().slice(0, 10),
      paymentType: 'Simulated Demo Payment',
    };
    onBookSession(booking);
    setBookingListing(null);
    setToast(
      `Booked "${booking.sessionTitle}" with ${booking.providerName} (${booking.slot}) via Simulated Payment.`
    );
  };

  const handleCreateTeachListing = (e: React.FormEvent) => {
    e.preventDefault();
    const skill = skills.find((s) => s.id === teachSkillId);
    if (!skill || !teachTitle.trim() || !teachDesc.trim()) return;
    const newListing: MarketplaceListing = {
      id: `listing-${Date.now()}`,
      providerId: student.id,
      providerName: student.fullName,
      providerCollege: `${student.collegeName} · ${student.department}`,
      providerBio:
        student.projectsAndCertifications ||
        `${student.academicYear} student mentor in ${skill.domain}.`,
      avatarUrl: '',
      skillId: skill.id,
      skillName: skill.name,
      domain: skill.domain,
      title: teachTitle.trim(),
      description: teachDesc.trim(),
      pricePerSession: Number(teachPrice) || 15,
      durationMinutes: Number(teachDuration) || 45,
      availability: teachSlots
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      rating: 5.0,
      reviewCount: 0,
      reviews: [],
      isUserListing: true,
    };
    onAddListing(newListing);
    setTeachTitle('');
    setTeachDesc('');
    setToast(`Published your paid teaching session for "${skill.name}".`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#6D4AFF]">
              Skill Community · Peer Learning, Mentoring & Workshops
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#1A1625]">
              Connect, Share Knowledge & Learn Together
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#5E5676]">
              Collaborate with fellow students, attend expert-led workshops, book 1-on-1 mentoring,
              or teach your strongest skills and track simulated earnings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <span className="rounded-xl bg-[#F3EEFF] px-3.5 py-2 text-xs font-semibold text-[#4C1D95]">
              Plan: <span className="font-mono">{student.membershipPlan}</span>
            </span>
            {!isPremium ? (
              <button
                type="button"
                onClick={() => setShowUpgradeModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
              >
                <Crown className="h-3.5 w-3.5" />
                Unlock Premium ($12/mo Simulated)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onUpgradePlan('FREE')}
                className="rounded-xl border border-[#DED8EC] bg-white px-3.5 py-2 text-xs font-medium text-[#5E5676] hover:bg-[#FAF9FD]"
              >
                Preview Free View
              </button>
            )}
          </div>
        </div>
      </section>

      {toast && (
        <div className="flex items-center justify-between rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-xs font-medium text-[#065F46]">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="underline">
            Dismiss
          </button>
        </div>
      )}

      {/* FREE PLAN EXPLORATION STATE */}
      {!isPremium ? (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#DCD4F4] bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-[#EFEBF7] pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6D4AFF]">
                  <Lock className="h-3.5 w-3.5" />
                  Free Plan Preview · Explore Premium Community Benefits
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1A1625]">
                  Upgrade to Join Peer Study Rooms, Workshops & Paid Mentoring
                </h2>
                <p className="mt-1 text-xs text-[#5E5676]">
                  All career roadmap and graph modules remain 100% free. Upgrade with simulated
                  checkout anytime to interact inside Skill Community.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUpgradeModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#6D4AFF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5B39E8] shrink-0 self-start"
              >
                <Crown className="h-4 w-4" />
                Activate Premium (Simulated)
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Users,
                  title: 'Connect with Peers',
                  desc: 'Match and network with students targeting Data Science, AI, Cloud, Security, and Design.',
                },
                {
                  icon: MessageSquare,
                  title: 'Communicate & Collaborate',
                  desc: 'Join active domain study rooms, share solutions, and form capstone teams.',
                },
                {
                  icon: BookOpen,
                  title: 'Knowledge Sharing Feed',
                  desc: 'Read and publish practical roadmaps, notes, and project tips from peers.',
                },
                {
                  icon: Video,
                  title: 'Expert Mentoring Sessions',
                  desc: 'Book 1-on-1 code reviews and topic deep-dives with vetted peer mentors.',
                },
                {
                  icon: DollarSign,
                  title: 'Paid Teaching & Earnings',
                  desc: 'Host paid 1-on-1 skill sessions in your strongest subjects and track simulated payouts.',
                },
                {
                  icon: Calendar,
                  title: 'Live Hands-On Workshops',
                  desc: 'Reserve seats in weekly portfolio sprints and deployment workshops.',
                },
              ].map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-4"
                  >
                    <Icon className="h-5 w-5 text-[#6D4AFF]" />
                    <h3 className="mt-2 font-display text-sm font-bold text-[#1A1625]">
                      {benefit.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5E5676]">{benefit.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Read-Only Preview of Live Workshops & Mentors */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#1A1625]">
                  Upcoming Community Workshops
                </h3>
                <span className="text-xs text-[#6B6482]">{workshops.length} scheduled</span>
              </div>
              <div className="divide-y divide-[#F4F1FA]">
                {workshops.map((w) => (
                  <div key={w.id} className="py-3 text-xs">
                    <div className="font-semibold text-[#1A1625]">{w.title}</div>
                    <div className="mt-0.5 text-[#5E5676]">
                      Host: {w.hostName} · {w.schedule} · {w.seatsLeft} seats left
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#1A1625]">
                  Featured Expert Mentors
                </h3>
                <span className="text-xs text-[#6B6482]">{listings.length} sessions</span>
              </div>
              <div className="divide-y divide-[#F4F1FA]">
                {listings.slice(0, 3).map((l) => (
                  <div key={l.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <div className="font-semibold text-[#1A1625] truncate">{l.title}</div>
                      <div className="text-[#5E5676]">
                        {l.providerName} · {l.skillName}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-[#4C1D95] shrink-0">
                      ${l.pricePerSession}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* PREMIUM INTERACTIVE COMMUNITY WORKSPACE */
        <div className="space-y-6">
          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-white border border-[#E6E1F2] p-1.5 text-xs font-semibold shadow-sm">
            {[
              { id: 'connect', label: 'Connect & Chat', icon: Users },
              { id: 'knowledge', label: 'Knowledge Sharing', icon: BookOpen },
              { id: 'mentoring', label: 'Mentoring & Teach', icon: DollarSign },
              { id: 'workshops', label: 'Workshops', icon: Calendar },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as typeof tab)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 transition-colors whitespace-nowrap ${
                    active ? 'bg-[#6D4AFF] text-white' : 'text-[#524A6B] hover:bg-[#FAF9FD]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {tab === 'connect' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Peer Connections */}
              <section className="lg:col-span-5 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-4">
                <h2 className="font-display text-base font-bold text-[#1A1625]">
                  Connect with Peers ({peers.filter((p) => p.connected).length} connected)
                </h2>
                <div className="space-y-3">
                  {peers.map((peer) => (
                    <div
                      key={peer.id}
                      className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {peer.avatarUrl ? (
                            <img
                              src={peer.avatarUrl}
                              alt={peer.fullName}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-full object-cover border border-[#E6E1F2]"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F3EEFF] text-[#6D4AFF]">
                              <User className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#1A1625] truncate">
                              {peer.fullName}
                            </div>
                            <div className="text-[11px] text-[#6B6482] truncate">
                              {peer.targetCareer} · {peer.college}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleConnectPeer(peer.id)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold shrink-0 ${
                            peer.connected
                              ? 'bg-[#ECFDF5] text-[#065F46]'
                              : 'bg-[#6D4AFF] text-white hover:bg-[#5B39E8]'
                          }`}
                        >
                          {peer.connected ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Connected
                            </>
                          ) : (
                            <>
                              <UserPlus className="h-3.5 w-3.5" />
                              Connect
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-[#524A6B]">{peer.bio}</p>
                      <div className="text-[11px] text-[#4C1D95] font-medium">
                        Skills: {peer.topSkills.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Live Collaboration Room */}
              <section className="lg:col-span-7 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEBF7] pb-3">
                    <h2 className="font-display text-base font-bold text-[#1A1625]">
                      Study Room Collaboration
                    </h2>
                    <select
                      value={activeChannel}
                      onChange={(e) => setActiveChannel(e.target.value)}
                      className="rounded-lg border border-[#DED8EC] bg-[#FAF9FD] px-3 py-1.5 text-xs font-semibold text-[#1A1625]"
                    >
                      <option>Data Science Study Room</option>
                      <option>Web & Cloud Builders</option>
                      <option>Career & Portfolio Feedback</option>
                    </select>
                  </div>

                  <div className="mt-4 space-y-3 max-h-[340px] overflow-y-auto pr-1">
                    {channelMessages.length === 0 ? (
                      <p className="py-8 text-center text-xs text-[#6B6482]">
                        Start the conversation in {activeChannel}!
                      </p>
                    ) : (
                      channelMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className="rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#1A1625]">
                              {msg.senderName}{' '}
                              <span className="font-normal text-[#6B6482]">· {msg.senderRole}</span>
                            </span>
                            <span className="text-[11px] text-[#6B6482]">{msg.timestamp}</span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-[#433C59]">{msg.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <form onSubmit={handleSendChat} className="mt-4 flex gap-2 border-t border-[#EFEBF7] pt-3">
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={`Message ${activeChannel}...`}
                    className="flex-1 rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3.5 py-2 text-xs outline-none focus:border-[#6D4AFF]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#6D4AFF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              </section>
            </div>
          )}

          {tab === 'knowledge' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handlePublishPost}
                className="lg:col-span-4 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-3.5 self-start"
              >
                <h2 className="font-display text-base font-bold text-[#1A1625]">
                  Share a Learning Note
                </h2>
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Topic Title</label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="e.g. Quick Checklist for Cleaning Datasets"
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Domain</label>
                  <select
                    value={postDomain}
                    onChange={(e) => setPostDomain(e.target.value as SkillDomain)}
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                  >
                    {ALL_DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#433C59]">Key Takeaway</label>
                  <textarea
                    rows={4}
                    required
                    value={postSummary}
                    onChange={(e) => setPostSummary(e.target.value)}
                    placeholder="Share a helpful tip, project lesson, or study resource..."
                    className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#6D4AFF] py-2.5 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                >
                  <Plus className="h-4 w-4" />
                  Publish Knowledge Post
                </button>
              </form>

              <section className="lg:col-span-8 space-y-4">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs text-[#5E5676]">
                      <span className="font-semibold text-[#6D4AFF]">{post.domain}</span>
                      <span>
                        {post.authorName} · {post.createdAt}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#1A1625]">{post.title}</h3>
                    <p className="text-xs leading-relaxed text-[#524A6B]">{post.summary}</p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => onToggleLikePost(post.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                          post.likedByMe
                            ? 'border-[#FBCFE8] bg-[#FDF2F8] text-[#9D174D]'
                            : 'border-[#E6E1F2] bg-[#FAF9FD] text-[#5E5676]'
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${post.likedByMe ? 'fill-[#DB2777]' : ''}`}
                        />
                        <span className="font-mono">{post.likes}</span>
                        Helpful
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            </div>
          )}

          {tab === 'mentoring' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-xl bg-white border border-[#E6E1F2] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setMentorMode('book')}
                    className={`rounded-lg px-4 py-2 ${
                      mentorMode === 'book' ? 'bg-[#F3EEFF] text-[#4C1D95]' : 'text-[#5E5676]'
                    }`}
                  >
                    Book Expert Sessions
                  </button>
                  <button
                    type="button"
                    onClick={() => setMentorMode('teach')}
                    className={`rounded-lg px-4 py-2 ${
                      mentorMode === 'teach' ? 'bg-[#F3EEFF] text-[#4C1D95]' : 'text-[#5E5676]'
                    }`}
                  >
                    Teach & Track Earnings
                  </button>
                </div>

                <div className="text-xs text-[#5E5676]">
                  All payments use simulated demo checkout
                </div>
              </div>

              {mentorMode === 'book' ? (
                <>
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {listings.map((item) => (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-3">
                            {item.avatarUrl ? (
                              <img
                                src={item.avatarUrl}
                                alt={item.providerName}
                                referrerPolicy="no-referrer"
                                className="h-11 w-11 rounded-full object-cover border border-[#E6E1F2]"
                              />
                            ) : (
                              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3EEFF] text-[#6D4AFF]">
                                <User className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="font-display text-sm font-bold text-[#1A1625] truncate">
                                {item.providerName}
                              </div>
                              <div className="flex items-center gap-1 text-xs text-[#5E5676]">
                                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                                <span className="font-mono font-semibold text-[#1A1625]">
                                  {item.rating.toFixed(1)}
                                </span>
                                <span>({item.reviewCount})</span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-3 text-xs font-semibold text-[#6D4AFF]">
                            {item.skillName} · {item.domain}
                          </div>
                          <h3 className="mt-1 font-display text-base font-bold text-[#1A1625]">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#524A6B]">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#EFEBF7] pt-3">
                          <div>
                            <span className="font-mono text-lg font-bold text-[#1A1625]">
                              ${item.pricePerSession}
                            </span>
                            <span className="text-xs text-[#6B6482]">
                              {' '}
                              / {item.durationMinutes}m
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setBookingListing(item);
                              setSelectedSlot(item.availability[0] || 'Flexible Slot');
                            }}
                            className="rounded-xl bg-[#6D4AFF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                          >
                            Book Session
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  <section className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
                    <h3 className="font-display text-base font-bold text-[#1A1625]">
                      Your Booked Sessions ({myLearnerBookings.length})
                    </h3>
                    <div className="mt-3 divide-y divide-[#F4F1FA]">
                      {myLearnerBookings.map((b) => (
                        <div
                          key={b.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-[#1A1625]">{b.sessionTitle}</div>
                            <div className="text-[#5E5676]">
                              Mentor: {b.providerName} · {b.slot} · {b.paymentType}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold">${b.amount}</span>
                            <span className="font-semibold text-[#059669]">{b.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleCreateTeachListing}
                    className="lg:col-span-5 rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-3.5"
                  >
                    <h3 className="font-display text-base font-bold text-[#1A1625]">
                      Conduct a Paid Learning Session
                    </h3>
                    <div>
                      <label className="block text-xs font-semibold text-[#433C59]">Skill</label>
                      <select
                        value={teachSkillId}
                        onChange={(e) => setTeachSkillId(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                      >
                        {skills.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name} ({s.domain})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#433C59]">
                        Session Title
                      </label>
                      <input
                        type="text"
                        required
                        value={teachTitle}
                        onChange={(e) => setTeachTitle(e.target.value)}
                        placeholder="e.g. SQL Joins & Interview Practice"
                        className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#433C59]">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={teachDesc}
                        onChange={(e) => setTeachDesc(e.target.value)}
                        placeholder="What will students learn or build with you?"
                        className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#433C59]">
                          Price ($ USD)
                        </label>
                        <input
                          type="number"
                          min={5}
                          max={150}
                          value={teachPrice}
                          onChange={(e) => setTeachPrice(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#433C59]">
                          Duration (Min)
                        </label>
                        <input
                          type="number"
                          min={15}
                          max={120}
                          step={15}
                          value={teachDuration}
                          onChange={(e) => setTeachDuration(Number(e.target.value))}
                          className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#433C59]">
                        Available Slots
                      </label>
                      <input
                        type="text"
                        value={teachSlots}
                        onChange={(e) => setTeachSlots(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#6D4AFF] py-2.5 text-xs font-semibold text-white hover:bg-[#5B39E8]"
                    >
                      <Plus className="h-4 w-4" />
                      Publish Teaching Session
                    </button>
                  </form>

                  <section className="lg:col-span-7 space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
                        <div className="text-xs text-[#6B6482]">Simulated Earnings</div>
                        <div className="mt-1 font-mono text-2xl font-bold text-[#059669]">
                          ${earnedTotal}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
                        <div className="text-xs text-[#6B6482]">Pending Payouts</div>
                        <div className="mt-1 font-mono text-2xl font-bold text-[#2563EB]">
                          ${pendingTotal}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm">
                        <div className="text-xs text-[#6B6482]">Active Sessions</div>
                        <div className="mt-1 font-mono text-2xl font-bold text-[#1A1625]">
                          {myProviderListings.length}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm space-y-4">
                      <h3 className="font-display text-base font-bold text-[#1A1625]">
                        Your Teaching Listings & Bookings
                      </h3>
                      {myProviderListings.length === 0 ? (
                        <p className="text-xs text-[#6B6482]">
                          Publish a teaching session on the left to test the mentor flow.
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {myProviderListings.map((l) => (
                            <div
                              key={l.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] p-3 text-xs"
                            >
                              <div>
                                <div className="font-semibold text-[#1A1625]">{l.title}</div>
                                <div className="text-[#5E5676]">
                                  {l.skillName} · ${l.pricePerSession}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setBookingListing(l);
                                  setSelectedSlot(l.availability[0] || 'Flexible Slot');
                                }}
                                className="rounded-lg border border-[#DCD4F4] bg-white px-2.5 py-1 font-semibold text-[#4C1D95]"
                              >
                                Simulate Student Booking
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {myProviderBookings.length > 0 && (
                        <div className="border-t border-[#EFEBF7] pt-3 space-y-2">
                          <div className="text-xs font-semibold text-[#433C59]">
                            Session Payout Queue
                          </div>
                          {myProviderBookings.map((b) => (
                            <div
                              key={b.id}
                              className="flex items-center justify-between py-2 text-xs"
                            >
                              <div>
                                <div className="font-semibold text-[#1A1625]">{b.sessionTitle}</div>
                                <div className="text-[#6B6482]">Learner: {b.learnerName}</div>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold">${b.amount}</span>
                                {b.status === 'Confirmed' ? (
                                  <button
                                    type="button"
                                    onClick={() => onCompleteBooking(b.id)}
                                    className="rounded-lg bg-[#059669] px-2.5 py-1 font-semibold text-white"
                                  >
                                    Mark Completed
                                  </button>
                                ) : (
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Paid
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}
            </div>
          )}

          {tab === 'workshops' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {workshops.map((ws) => (
                <article
                  key={ws.id}
                  className="rounded-2xl border border-[#E6E1F2] bg-white p-5 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#5E5676]">
                      <span className="font-semibold text-[#6D4AFF]">{ws.domain}</span>
                      <span className="font-mono">{ws.seatsLeft} seats left</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#1A1625]">
                      {ws.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#524A6B]">
                      {ws.description}
                    </p>
                    <div className="mt-3 text-xs text-[#433C59]">
                      Host: <span className="font-semibold">{ws.hostName}</span>
                      <br />
                      Schedule: <span className="font-semibold">{ws.schedule}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleWorkshop(ws.id)}
                    className={`w-full rounded-xl py-2 text-xs font-semibold transition-colors ${
                      ws.joined
                        ? 'bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]'
                        : 'bg-[#6D4AFF] text-white hover:bg-[#5B39E8]'
                    }`}
                  >
                    {ws.joined ? 'Seat Reserved (Joined)' : 'Join Workshop'}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Simulated Payment Modal for Premium Upgrade */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1625]/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold text-[#6D4AFF]">
                  Simulated Premium Checkout
                </div>
                <h3 className="mt-0.5 font-display text-lg font-bold text-[#1A1625]">
                  SKILLMESH Premium Membership
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="rounded-lg p-1 text-[#6B6482] hover:bg-[#F3F0FA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
              Simulated payment preview only. No real billing or card charge occurs.
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-4 py-3 text-sm">
              <span className="text-[#5E5676]">Monthly Membership</span>
              <span className="font-mono text-lg font-bold text-[#1A1625]">$12.00</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onUpgradePlan('PREMIUM');
                setShowUpgradeModal(false);
                setToast('Premium membership activated (Simulated)! Welcome to Skill Community.');
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D4AFF] py-2.5 text-sm font-semibold text-white hover:bg-[#5B39E8]"
            >
              <CreditCard className="h-4 w-4" />
              Confirm Simulated Upgrade
            </button>
          </div>
        </div>
      )}

      {/* Simulated Session Booking Checkout Modal */}
      {bookingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1625]/45 p-4">
          <form
            onSubmit={handleConfirmBooking}
            className="w-full max-w-md rounded-2xl border border-[#E6E1F2] bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold text-[#6D4AFF]">
                  Simulated Session Booking
                </div>
                <h3 className="mt-0.5 font-display text-lg font-bold text-[#1A1625]">
                  {bookingListing.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingListing(null)}
                className="rounded-lg p-1 text-[#6B6482] hover:bg-[#F3F0FA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
              Simulated payment workflow. No real card or external payment gateway is charged.
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#433C59]">Select Slot</label>
              <select
                value={selectedSlot}
                onChange={(e) => setSelectedSlot(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DED8EC] bg-[#FCFBFE] px-3 py-2 text-sm"
              >
                {bookingListing.availability.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#EFEBF7] bg-[#FAF9FD] px-4 py-3 text-sm">
              <span className="text-[#5E5676]">Session Fee</span>
              <span className="font-mono text-lg font-bold text-[#1A1625]">
                ${bookingListing.pricePerSession}.00
              </span>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D4AFF] py-2.5 text-sm font-semibold text-white hover:bg-[#5B39E8]"
            >
              <CreditCard className="h-4 w-4" />
              Confirm Simulated Payment (${bookingListing.pricePerSession})
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
