<script setup lang="ts">
import { Page } from '@lfh/ui/layouts/page'
import { SyncDashboard } from '@lfh/ui/components/sync'
import { useSyncEngine } from '#/composables/syncbase'
import { toast } from '@lfh/ui/components/data/toast/toast'

const {
  isLoading,
  isEngineRunning,
  syncEngine,
  connectedPeers,
  syncingPeers,
  startEngine,
  stopEngine,
  connectToPeer,
  disconnectFromPeer,
  syncWithPeer,
  addNewPeer,
} = useSyncEngine()

// Event handlers
const handleStartEngine = async () => {
  await startEngine()
  toast({
    title: 'Sync Engine Started',
    description: 'The sync engine is now running and ready to connect to peers.',
  })
}

const handleStopEngine = async () => {
  await stopEngine()
  toast({
    title: 'Sync Engine Stopped',
    description: 'The sync engine has been stopped and all peer connections closed.',
    variant: 'destructive',
  })
}

const handleConnectPeer = async (peer: any) => {
  await connectToPeer(peer)
  toast({
    title: 'Connecting to Peer',
    description: `Attempting to connect to ${peer.label || peer.id}`,
  })
}

const handleDisconnectPeer = async (peer: any) => {
  await disconnectFromPeer(peer)
  toast({
    title: 'Peer Disconnected',
    description: `Disconnected from ${peer.label || peer.id}`,
    variant: 'destructive',
  })
}

const handleSyncPeer = async (peer: any) => {
  await syncWithPeer(peer)
  toast({
    title: 'Sync Started',
    description: `Started syncing with ${peer.label || peer.id}`,
  })
}

const handleAddPeer = () => {
  addNewPeer()
  toast({
    title: 'Peer Added',
    description: 'A new peer has been added to your network.',
  })
}

const handleCopyNodeId = (nodeId: string) => {
  toast({
    title: 'Node ID Copied',
    description: 'The node ID has been copied to your clipboard.',
  })
}

const handleOpenEngineSettings = () => {
  toast({
    title: 'Settings',
    description: 'Sync engine settings would open here.',
  })
}

const handleShowPeerDetails = (peer: any) => {
  toast({
    title: 'Peer Details',
    description: `Viewing details for ${peer.label || peer.id}`,
  })
}
</script>

<template>
  <Page title="Syncbase" subtitle="Manage your healthcare data synchronization across devices and backup systems.">  
    <!-- Sync Dashboard -->
    <SyncDashboard 
      :sync-engine="syncEngine"
      :is-loading="isLoading"
      :is-engine-running="isEngineRunning"
      @start-engine="handleStartEngine"
      @stop-engine="handleStopEngine"
      @open-engine-settings="handleOpenEngineSettings"
      @copy-node-id="handleCopyNodeId"
      @connect-peer="handleConnectPeer"
      @disconnect-peer="handleDisconnectPeer"
      @sync-peer="handleSyncPeer"
      @show-peer-details="handleShowPeerDetails"
      @add-peer="handleAddPeer"
    />
  </Page>
</template>