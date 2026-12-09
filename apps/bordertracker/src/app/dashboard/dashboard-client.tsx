'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Badge, Button, Callout, CiriUi } from '@denexapp/ciri-ui';
import { MovementFormDialog } from '@/components/movement-form-dialog';
import { computeDashboardSummary } from '@/lib/domain/heuristics';
import {
  MOVEMENT_TYPE_LABELS,
  TRANSPORT_MODE_LABELS,
  type BorderCheckpointDto,
  type CrossBorderMovementDto,
  type DocumentDto,
  type MovementDefaults,
  type RegionDto,
} from '@/lib/domain/types';
import { helperText, linkReset, row, stack } from '../auth.css';
import { appContainer } from '../page.css';
import {
  badgeRow,
  contentGrid,
  headerRow,
  metricsGrid,
  metricValue,
  movementList,
  movementMeta,
  movementRow,
  movementRowCanceled,
  movementTitle,
  movementPrimary,
  pageSubtitle,
  pageTitle,
  regionItem,
  regionList,
  statusMetaRow,
  titleBlock,
} from './dashboard.css';

interface DashboardClientProps {
  user: {
    id: string;
    name: string;
  };
  movements: CrossBorderMovementDto[];
  regions: RegionDto[];
  checkpoints: BorderCheckpointDto[];
  documents: DocumentDto[];
  defaults: MovementDefaults;
}

function formatDateDisplay(iso: string, isDatetime: boolean): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  if (isDatetime) {
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function DashboardClient({
  user,
  movements,
  regions,
  checkpoints,
  documents,
  defaults,
}: DashboardClientProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const regionsById = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);
  const checkpointsById = useMemo(
    () => new Map(checkpoints.map((cp) => [cp.id, cp])),
    [checkpoints],
  );

  const summary = useMemo(
    () => computeDashboardSummary(movements, regionsById),
    [movements, regionsById],
  );

  const renderStatusCard = () => {
    if (summary.currentStatus.kind === 'empty') {
      return (
        <CiriUi
          title="No border crossings recorded yet"
          description="Log your first arrival or departure to start tracking stay durations and regions."
          elevation="surface0"
        >
          <div className={statusMetaRow}>
            <Button variant="primary" onClick={() => setAddOpen(true)}>
              + Log your first movement
            </Button>
          </div>
        </CiriUi>
      );
    }

    if (summary.currentStatus.kind === 'in_region') {
      const { region, sinceDate, daysInRegion, movement } = summary.currentStatus;
      const checkpoint = movement.borderCheckpointId
        ? checkpointsById.get(movement.borderCheckpointId)
        : null;
      const regionLabel = region
        ? `${region.icon ? `${region.icon} ` : ''}${region.name}`
        : 'Current Region';

      return (
        <CiriUi
          title={`Currently in ${regionLabel}`}
          description={`Entered on ${formatDateDisplay(sinceDate, movement.isDatetime)}${checkpoint ? ` via ${checkpoint.name}` : ''}.`}
          elevation="surface0"
        >
          <div className={statusMetaRow}>
            <Badge variant="success" size="md">
              {daysInRegion} {daysInRegion === 1 ? 'day' : 'days'} in region
            </Badge>
            <Badge variant="neutral" size="md">
              Movement #{movement.number}
            </Badge>
            {movement.way ? (
              <Badge variant="accent" size="md">
                {TRANSPORT_MODE_LABELS[movement.way]}
              </Badge>
            ) : null}
          </div>
        </CiriUi>
      );
    }

    const { region, onDate, movement } = summary.currentStatus;
    const regionLabel = region
      ? `${region.icon ? `${region.icon} ` : ''}${region.name}`
      : 'previous region';

    return (
      <CiriUi
        title={`Departed from ${regionLabel}`}
        description={`Latest active crossing was a departure on ${formatDateDisplay(onDate, movement.isDatetime)}.`}
        elevation="surface0"
      >
        <div className={statusMetaRow}>
          <Badge variant="accent" size="md">
            In transit / departed
          </Badge>
          <Badge variant="neutral" size="md">
            Movement #{movement.number}
          </Badge>
        </div>
      </CiriUi>
    );
  };

  return (
    <main className={appContainer}>
      <div className={headerRow}>
        <div className={titleBlock}>
          <h1 className={pageTitle}>Welcome back, {user.name}</h1>
          <p className={pageSubtitle}>
            Overview of your current location, border crossing totals, and recent activity.
          </p>
        </div>
        <Button variant="primary" onClick={() => setAddOpen(true)}>
          + Add movement
        </Button>
      </div>

      {statusMessage ? (
        <Callout variant="success" role="status">
          {statusMessage}
        </Callout>
      ) : null}

      {renderStatusCard()}

      <div className={metricsGrid}>
        <CiriUi title="Active Crossings" description="Excludes canceled" elevation="surface1">
          <div className={metricValue}>{summary.activeMovementsCount}</div>
        </CiriUi>
        <CiriUi title="Regions Visited" description="Distinct countries" elevation="surface1">
          <div className={metricValue}>{summary.uniqueRegionsCount}</div>
        </CiriUi>
        <CiriUi title="This Year" description="Active crossings" elevation="surface1">
          <div className={metricValue}>{summary.crossingsThisYear}</div>
        </CiriUi>
        <CiriUi title="Saved Documents" description="Passports & visas" elevation="surface1">
          <div className={metricValue}>{documents.length}</div>
        </CiriUi>
      </div>

      <div className={contentGrid}>
        <CiriUi
          title="Recent Movements"
          description="Your latest 5 recorded crossings."
          elevation="surface0"
        >
          {summary.recentMovements.length === 0 ? (
            <p className={helperText}>No movements recorded yet.</p>
          ) : (
            <ul className={movementList}>
              {summary.recentMovements.map((m) => {
                const region = m.regionId ? regionsById.get(m.regionId) : null;
                const checkpoint = m.borderCheckpointId
                  ? checkpointsById.get(m.borderCheckpointId)
                  : null;
                const isCanceled = m.additionalStatus.includes('canceled');

                return (
                  <li
                    key={m.id}
                    className={[movementRow, isCanceled ? movementRowCanceled : undefined]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className={movementPrimary}>
                      <span className={movementTitle}>
                        #{m.number} · {m.name}
                      </span>
                      <span className={movementMeta}>
                        {region
                          ? `${region.icon ? `${region.icon} ` : ''}${region.name}`
                          : 'No region'}
                        {checkpoint ? ` · ${checkpoint.name}` : ''} ·{' '}
                        {formatDateDisplay(m.date, m.isDatetime)}
                      </span>
                    </div>
                    <div className={badgeRow}>
                      <Badge variant={m.type === 'arrival' ? 'success' : 'accent'}>
                        {MOVEMENT_TYPE_LABELS[m.type]}
                      </Badge>
                      {m.way ? (
                        <Badge variant="neutral">{TRANSPORT_MODE_LABELS[m.way]}</Badge>
                      ) : null}
                      {isCanceled ? <Badge variant="danger">Canceled</Badge> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className={statusMetaRow}>
            <Link href="/movements" className={linkReset}>
              <Button variant="secondary" size="sm">
                View all movements
              </Button>
            </Link>
          </div>
        </CiriUi>

        <div className={stack}>
          <CiriUi
            title="Top Regions"
            description="Most frequently crossed regions (active crossings)."
            elevation="surface0"
          >
            {summary.topRegions.length === 0 ? (
              <p className={helperText}>Regions will appear here once you log crossings.</p>
            ) : (
              <ul className={regionList}>
                {summary.topRegions.map(({ region, count }) => (
                  <li key={region.id} className={regionItem}>
                    <span>
                      {region.icon ? `${region.icon} ` : ''}
                      {region.name}
                    </span>
                    <Badge variant="neutral">{count}</Badge>
                  </li>
                ))}
              </ul>
            )}

            <div className={row} style={{ marginTop: '16px' }}>
              <Link href="/account?tab=documents" className={linkReset}>
                <Button variant="outline" size="sm">
                  Manage documents
                </Button>
              </Link>
              <Link href="/account?tab=checkpoints" className={linkReset}>
                <Button variant="ghost" size="sm">
                  Manage checkpoints
                </Button>
              </Link>
            </div>
          </CiriUi>
        </div>
      </div>

      <MovementFormDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        defaults={defaults}
        regions={regions}
        checkpoints={checkpoints}
        documents={documents}
        onSaved={setStatusMessage}
      />
    </main>
  );
}
