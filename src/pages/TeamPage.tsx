import React from 'react';
import { Facebook, Github, Instagram, Linkedin, Mail, Phone, Twitter } from 'lucide-react';
import { MediaImg } from '../components/MediaImg';
import type { PublicSiteBundle } from '../lib/cms';
import type { TeamMember } from '../lib/types';
import { getDefaultTeamContact, getDefaultTeamPhoto } from '../lib/defaults';
import { normalizeExternalUrl } from '../lib/validation';

interface TeamPageProps {
  data: PublicSiteBundle;
  onNavigate: (path: string) => void;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/\(.*?\)/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'ET';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function resolveMemberPhoto(member: TeamMember): string {
  return member.photoUrl || getDefaultTeamPhoto(member.name);
}

function isOrbitCard(url: string): boolean {
  return /\/Orbit_\d+___/i.test(url);
}

const MemberPortrait: React.FC<{ member: TeamMember; large?: boolean }> = ({
  member,
  large = false,
}) => {
  const photo = resolveMemberPhoto(member);

  if (photo && isOrbitCard(photo)) {
    return (
      <div
        className={`w-full ${large ? 'max-w-[340px]' : ''} mx-auto rounded-xl overflow-hidden border border-blue-500/30 bg-[#04122d] shadow-xl shadow-blue-950/50`}
      >
        <MediaImg
          src={photo}
          alt={`${member.name} — ${member.role}`}
          aspectClass="aspect-[4/5]"
          className="w-full h-full object-contain bg-[#04122d]"
          fallbackTitle={getInitials(member.name)}
        />
      </div>
    );
  }

  const sizeClass = large ? 'w-40 h-40 sm:w-44 sm:h-44' : 'w-28 h-28 sm:w-32 sm:h-32';
  return (
    <div
      className={`${sizeClass} rounded-full p-1 bg-gradient-to-br from-blue-500 via-cyan-400 to-blue-600 mx-auto shrink-0 shadow-lg shadow-blue-950/50`}
    >
      <div className="w-full h-full rounded-full overflow-hidden bg-[#0a1226] flex items-center justify-center">
        {photo ? (
          <MediaImg
            src={photo}
            alt={member.name}
            containerClassName="w-full h-full"
            className="w-full h-full object-cover object-top"
            fallbackTitle={getInitials(member.name)}
          />
        ) : (
          <span
            className={`${large ? 'text-4xl' : 'text-2xl'} font-semibold tracking-tight text-cyan-100`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {getInitials(member.name)}
          </span>
        )}
      </div>
    </div>
  );
};

const SocialLinks: React.FC<{ member: TeamMember }> = ({ member }) => {
  const defaults = getDefaultTeamContact(member.name);
  const email = (member.email?.trim() || defaults.email || '').trim();
  const phone = (member.phone?.trim() || defaults.phone || '').trim();
  const cleanPhoneHref = phone.replace(/[^\d+]/g, '');

  const socialItems = [
    {
      label: 'LinkedIn',
      href: normalizeExternalUrl(member.linkedinUrl || defaults.linkedinUrl),
      icon: Linkedin,
    },
    {
      label: 'Facebook',
      href: normalizeExternalUrl(member.facebookUrl || defaults.facebookUrl),
      icon: Facebook,
    },
    {
      label: 'Instagram',
      href: normalizeExternalUrl(member.instagramUrl || defaults.instagramUrl),
      icon: Instagram,
    },
    { label: 'Twitter / X', href: normalizeExternalUrl(member.twitterUrl), icon: Twitter },
    { label: 'GitHub', href: normalizeExternalUrl(member.githubUrl), icon: Github },
  ].filter((i) => Boolean(i.href));

  if (!email && !phone && socialItems.length === 0) return null;

  return (
    <div className="w-full mt-4 pt-3.5 border-t border-slate-800/80 space-y-2.5">
      {(email || phone) && (
        <div className="flex flex-col items-center gap-1.5 text-xs text-slate-300">
          {email && (
            <a
              href={`mailto:${email}`}
              className="inline-flex items-center gap-1.5 hover:text-cyan-300 transition-colors break-all"
            >
              <Mail className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{email}</span>
            </a>
          )}
          {phone && (
            <a
              href={`tel:${cleanPhoneHref}`}
              className="inline-flex items-center gap-1.5 hover:text-cyan-300 transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{phone}</span>
            </a>
          )}
        </div>
      )}
      {socialItems.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {socialItems.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${member.name} on ${label}`}
              title={label}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-700/80 text-xs text-slate-300 hover:text-white hover:border-cyan-400/60 hover:bg-blue-500/10 transition-colors"
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export const TeamPage: React.FC<TeamPageProps> = ({ data, onNavigate }) => {
  const { team } = data;
  const president = team[0];
  const rest = team.slice(1);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
      <div className="max-w-3xl mx-auto text-center mb-16">
        <p className="text-xs font-medium text-cyan-400 mb-3">
          One Vision · Ten Founding Leaders
        </p>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white mb-4">
          Meet the Founding Team
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          The people behind the vision — united to advance digital literacy, technology awareness,
          solution development, and public research.
        </p>
      </div>

      {team.length === 0 ? (
        <div className="glass-panel rounded-xl p-12 text-center">
          <p className="text-slate-300 mb-4">
            Team profiles have not been published to the live database yet.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/admin')}
            className="px-5 py-2.5 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors cursor-pointer"
          >
            Open Founder Portal to Initialize
          </button>
        </div>
      ) : (
        <>
          {/* Lead Highlight (Founder / President) */}
          {president && (() => {
            const cardPhoto = isOrbitCard(resolveMemberPhoto(president));
            return (
              <div className="max-w-md mx-auto glass-panel rounded-2xl p-5 sm:p-6 text-center mb-14">
                <MemberPortrait member={president} large />
                {!cardPhoto && (
                  <>
                    <p className="text-xs font-medium text-cyan-300 tracking-wide mt-6 mb-1.5">
                      {president.role}
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                      {president.name}
                    </h2>
                  </>
                )}
                {president.responsibilities && (
                  <p className={`text-sm text-slate-300 leading-relaxed ${cardPhoto ? 'mt-5' : 'mb-3'}`}>
                    {president.responsibilities}
                  </p>
                )}
                {president.bio && !president.bio.includes('Edit biography') && (
                  <p className="text-sm text-slate-400 leading-relaxed mt-2">{president.bio}</p>
                )}
                <SocialLinks member={president} />
              </div>
            );
          })()}

          {/* Remaining Leaders Grid */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {rest.map((member) => {
                const cardPhoto = isOrbitCard(resolveMemberPhoto(member));
                return (
                  <article
                    key={member.id}
                    className="glass-panel rounded-2xl p-5 text-center flex flex-col items-center"
                  >
                    <MemberPortrait member={member} />
                    {!cardPhoto && (
                      <>
                        <p className="text-xs font-medium text-cyan-300 mt-5 mb-1">
                          {member.role}
                        </p>
                        <h3 className="text-lg font-semibold text-white mb-2 leading-snug">
                          {member.name}
                        </h3>
                      </>
                    )}
                    {member.responsibilities && (
                      <p
                        className={`text-sm text-slate-300 leading-relaxed flex-1 ${
                          cardPhoto ? 'mt-4' : ''
                        }`}
                      >
                        {member.responsibilities}
                      </p>
                    )}
                    <SocialLinks member={member} />
                  </article>
                );
              })}
            </div>
          )}

          <div className="mt-16 text-center border-t border-slate-800/80 pt-10">
            <p className="text-sm text-slate-400 mb-4">
              Elite Team! We&apos;re Rising — interested in volunteering or collaborating with our
              leadership team?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/join')}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
            >
              Apply to Join Elite Team
            </button>
          </div>
        </>
      )}
    </div>
  );
};
