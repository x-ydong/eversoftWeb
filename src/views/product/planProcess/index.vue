<template>
  <!-- 工序排程 -->
  <div class="tabs-container">
    <el-tabs
      v-model="activeName"
      @tab-click="handleClick"
    >
      <!-- TODO: 暂时去掉tab页的v-if权限管理，因为现在权限管理里只剩下一个工序排程的总权限了。以后恢复可加上 v-if="handleDisabled($store, permission.pre)" -->
      <el-tab-pane label="印前" name="pre">
        <template v-if="activeName==='pre'">
          <plate ref="pre" />
        </template>
      </el-tab-pane>

      <!-- TODO: 权限恢复可加 v-if="handleDisabled($store, permission.cut)" -->
      <el-tab-pane label="切纸" name="cut">
        <template v-if="activeName==='cut'">
          <cut ref="cut" />
        </template>
      </el-tab-pane>

      <!-- TODO: 权限恢复可加 v-if="handleDisabled($store, permission.corrugated)" -->
      <el-tab-pane label="瓦楞" name="corrugated">
        <template v-if="activeName==='corrugated'">
          <corrugated ref="corrugated" />
        </template>
      </el-tab-pane>

      <!-- TODO: 权限恢复可加 v-if="handleDisabled($store, permission.print)" -->
      <el-tab-pane label="印刷" name="print">
        <template v-if="activeName==='print'">
          <print ref="print" />
        </template>
      </el-tab-pane>

      <!-- TODO: 权限恢复可加 v-if="handleDisabled($store, permission.after)" -->
      <el-tab-pane label="印后" name="after">
        <template v-if="activeName==='after'">
          <after ref="after" />
        </template>
      </el-tab-pane>

      <!-- TODO: 权限恢复可加 v-if="handleDisabled($store, permission.forming)" -->
      <el-tab-pane label="成型" name="forming">
        <template v-if="activeName==='forming'">
          <forming ref="forming" />
        </template>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import Plate from './moduel/plate'
import Cut from './moduel/cut'
import Corrugated from './moduel/corrugated'
import Print from './moduel/print'
import After from './moduel/after'
import Forming from './moduel/forming'
import { handleDisabled } from '@/utils'

export default {
  name: 'PlanProcess',
  components: {
    Plate,
    Cut,
    Corrugated,
    Print,
    After,
    Forming
  },
  filters: {
    cutBracket(val) {
      if (val) {
        return val.substr(0, val.indexOf('('))
      } else {
        return null
      }
    }
  },
  data() {
    return {
      activeName: 'pre', // 默认显示第一个tab
      permission: {
        pre: ['admin', 'preProcessSch:list'],
        cut: ['admin', 'cutProcessSch:list'],
        corrugated: ['admin', 'corrugatedSch:list'],
        print: ['admin', 'printProcessSch:list'],
        after: ['admin', 'afterProcessSch:list'],
        forming: ['admin', 'formingProcessSch:list']
      }
    }
  },
  watch: {
    activeName(val) {
      this.$nextTick(() => {
        if (val === 'pre' && this.$refs.pre) {
          this.$refs.pre.handleTableHeight()
        } else if (val === 'cut' && this.$refs.cut) {
          this.$refs.cut.handleTableHeight()
        } else if (val === 'corrugated' && this.$refs.corrugated) {
          this.$refs.corrugated.handleTableHeight()
        } else if (val === 'print' && this.$refs.print) {
          this.$refs.print.handleTableHeight()
        } else if (val === 'after' && this.$refs.after) {
          this.$refs.after.handleTableHeight()
        } else if (val === 'forming' && this.$refs.forming) {
          this.$refs.forming.handleTableHeight()
        }
      })
    }
  },
  mounted() {
    // 因为统一收归到了“工序排程”这一个大权限，下面各个 tab 面板的 v-if 和 mounted 检测可以全放开，直接使用默认值
    /* TODO: 以后如果要恢复每个工序单独的权限标签控制，可恢复下方验证代码
    let found = false
    const userAuths = this.$store.getters.roles

    for (const [key, value] of Object.entries(this.permission)) {
      for (const role of userAuths) {
        if (value.includes(role)) {
          this.activeName = key
          found = true
          break
        }
      }
      if (found) break
    }

    if (!found) {
      if (this.handleDisabled(this.$store, this.permission.pre)) this.activeName = 'pre'
      else if (this.handleDisabled(this.$store, this.permission.cut)) this.activeName = 'cut'
      else if (this.handleDisabled(this.$store, this.permission.corrugated)) this.activeName = 'corrugated'
      else if (this.handleDisabled(this.$store, this.permission.print)) this.activeName = 'print'
      else if (this.handleDisabled(this.$store, this.permission.after)) this.activeName = 'after'
      else if (this.handleDisabled(this.$store, this.permission.forming)) this.activeName = 'forming'
      else this.activeName = 'pre'
    }
    */
  },
  methods: {
    handleClick(val) {
    },
    handleDisabled(store, permission) {
      const { handleDisabled } = require('@/utils');
      return handleDisabled(store, permission);
    }
  }
}
</script>

<style lang="scss" scoped>
.tabs-container {
  padding-left: 20px;
}

</style>
<style lang="scss">
  .tabs-container {
  .el-table__cell{
    transition:none !important;
    -webkit-transition:none !important;
  }
}
</style>
