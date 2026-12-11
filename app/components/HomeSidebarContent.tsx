"use client";

import {
  Bookmark,
  Circle,
  LogOut,
  LucideProps,
  Moon,
  User
} from "lucide-react";
import { Follow, ProfileImg } from "./Ui";
import Link from "next/link";
import { useSidebar } from "./useHomeSidebar";
import {
  ForwardRefExoticComponent,
  RefAttributes,
  useActionState,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { AuthContext } from "../utils/helper";
import { logoutUser } from "../lib/actions/auth/signup";
import { ProfileSkeleton } from "./Skeleton";
import { AuthorProps, ListProps, LucideIcon } from "../utils/type";



function SidebarHeaderContent({ data }: { data: AuthorProps }) {
  const { closeSidebar } = useSidebar();

  return (
    <div className="flex flex-col gap-y-4 pt-7 text-sm border-b-2 border-faint-lg pb-4">
      <Link href={`${data.username}`} onClick={closeSidebar}>
        <ProfileImg profileImgUrl={`${data.profileImgUrl}`} />
      </Link>

      <div className="flex flex-col">
        <h1 className="text-2xl">{data.name}</h1>
        <p className="text-faint">{data.username}</p>
        <div className="flex gap-x-3">
          <Follow count={data._count.followings} text="Following" />
          <Follow count={data._count.followers} text="Followers" />
        </div>
      </div>
    </div>
  );
}

export function LogoutButton({
  text,
  Icon
}: {
  text: string;
  Icon: LucideIcon;
}) {
  const [_logoutState, logoutAction, _loginPending] = useActionState(
    logoutUser,
    null
  );

  return (
    <form action={logoutAction}>
      <button type="submit" className="grid grid-cols-[20px_1fr] gap-x-4">
        <div>{<Icon />}</div>
        <div>{text}</div>
      </button>
    </form>
  );
}

const SidebarLists = [
  {
    id: "profile",
    Icon: User,
    text: "Profile",
    route: ""
  },
  {
    id: "bookmark",
    Icon: Bookmark,
    text: "Bookmark",
    route: "/bookmark"
  },
  {
    id: "logout",
    Icon: LogOut,
    text: "Logout",
    route: "/bookmark"
  }
];

function List({ list, username }: { list: ListProps; username: string }) {
  const { closeSidebar } = useSidebar();

  const { id, route, text, Icon } = list;

  return (
    <Link
      onClick={closeSidebar}
      href={id === "profile" ? username : route}
      className="grid grid-cols-[20px_1fr] gap-x-4"
    >
      <div>{<Icon />}</div>
      <div>{text}</div>
    </Link>
  );
}

function ApplyTheme({
  id,
  text,
  themeValue
}: {
  id: string;
  text: string;
  themeValue: string;
}) {
  return (
    <div className="font-bold flex justify-between" data-theme={id}>
      <p className="pointer-events-none">{text}</p>
      <Circle
        className={`pointer-events-none ${themeValue === id ? "fill-pri stroke-none" : "fill-white stroke-black"}`}
      />{" "}
    </div>
  );
}

export function HomeSidebarContent({ data }: { data: AuthorProps }) {
  const userObj = useContext(AuthContext);
  if (!userObj) return;
  const user = userObj.user;

  const [themeValue, setThemeValue] = useState("device-theme");
  const [html, setHtml] = useState<HTMLHtmlElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const isOpenRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  const openSidebar = useCallback(() => {
    if (isOpenRef.current) return;
    setIsOpen(true);
    window.history.pushState({ themeSetup: true }, "", window.location.href);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (isOpenRef.current) closeSidebar();
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [closeSidebar]);

  const handleClose = () => {
    if (isOpenRef.current) {
      window.history.back();
    }
  };

  useEffect(() => {
    setHtml(document.querySelector("html"));
  }, []);

  function handleApplyTheme(e: React.MouseEvent<HTMLDivElement>) {
    e.stopPropagation();

    const target = e.target as HTMLElement;

    if (!target.dataset.theme) return;

    switch (target.dataset.theme) {
      case "off-dark-mode":
        setLightTheme();
        break;

      case "on-dark-mode":
        setDarkTheme();
        break;

      case "device-theme":
        setDeviceTheme();
        break;

      default:
        "";
    }

    setThemeValue(target.dataset.theme);
  }

  function setLightTheme() {
    html?.classList?.remove("dark-theme");
    html?.classList?.add("light-theme");
  }

  function setDarkTheme() {
    html?.classList?.add("dark-theme");
    html?.classList?.remove("light-theme");
  }

  function setDeviceTheme() {
    html?.classList?.remove("dark-theme");
    html?.classList?.remove("light-theme");
  }

  if (!data) return <ProfileSkeleton />;

  return (
    <>
      <div className="grid grid-rows-[max-content_max-content_1fr] pl-2 min-h-dvh">
        <SidebarHeaderContent data={data} />

        <div className="flex flex-col gap-y-6 text-xl py-8">
          {SidebarLists.map((list) =>
            list.id === "logout" ? (
              <LogoutButton key={list.id} Icon={list.Icon} text={list.text} />
            ) : (
              <List key={list.id} list={list} username={user.username!}></List>
            )
          )}
        </div>

        <div className="flex items-end pb-5">
          <button onClick={openSidebar}>
            <Moon />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          className={`
            fixed inset-0 z-60 bg-white/50 text-black transition-opacity duration-100 w-dvw
          `}
          onClick={handleClose}
        >
          <div className="flex items-end h-dvh">
            <div
              onClick={handleApplyTheme}
              className=" pl-2 pb-2 pt-8 pr-6 rounded-l-xl rounded-r-xl bg-white border-t-2 border-black-trans flex-1"
            >
              <div className="pb-6">Dark mode</div>

              <div className="flex flex-col gap-y-6">
                <ApplyTheme
                  id="off-dark-mode"
                  text="Off"
                  themeValue={themeValue}
                />

                <ApplyTheme
                  id="on-dark-mode"
                  text="On"
                  themeValue={themeValue}
                />

                <ApplyTheme
                  id="device-theme"
                  text="Use device settings"
                  themeValue={themeValue}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
